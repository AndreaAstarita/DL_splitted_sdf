/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/file', 'N/log', 'N/query', 'N/record', 'N/runtime', 'N/search', 'N/task/accounting/recognition'],
/**
 * @param {email} email
 * @param {file} file
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {runtime} runtime
 * @param {search} search
 * @param {recognition} recognition
 */
function(email, file, log, query, record, runtime, search, recognition) {
   
	
	// Differenza tra array:
	function arr_diff(a1, a2) {

	    var a = [], diff = [];

	    for (var i = 0; i < a1.length; i++) {
	        a[a1[i]] = true;
	    }

	    for (var i = 0; i < a2.length; i++) {
	        if (a[a2[i]]) {
	            delete a[a2[i]];
	        } else {
	            a[a2[i]] = true;
	        }
	    }

	    for (var k in a) {
	        diff.push(k);
	    }

	    return diff;
	}
	
	function getUnique(array){
        var uniqueArray = [];
        
        // Loop through array values
        for(i=0; i < array.length; i++){
            if(uniqueArray.indexOf(array[i]) === -1) {
                uniqueArray.push(array[i]);
            }
        }
        return uniqueArray;
    }
	
	function verificaSeriali(seriale, ordine, linea){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_seriale_provette = '"+ seriale.trim()+"' AND "+
	        "  s.custrecord_num_so = '"+ordine.trim()+"' AND "+
	        "  s.custrecord_rif_line_id = '"+linea.trim()+ "'";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug('ho creato la query');
		var serialiID ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		serialiID = row.value.getValue(0);
            log.debug('Seriale Presente: ' + row.value.getValue(0));
            //return true;
	    });
		// --------------------------------------- //
		return serialiID;
	}
	
	function verificaSerialiMassiva(seriali, ordine, linea){
		// SE UN CAMPO è NULLO BISOGNA INDICARLO COME 'IS NULL': se metto le virgolette vuote non funziona.
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_seriale_provette" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_num_so = '"+ordine.trim()+"' AND "+
	        "  s.custrecord_rif_line_id = '"+linea.trim()+ "' AND "+
	        "  s.custrecord_seriale_provette IN ("+seriali+")"; // Contiene tutti i seriali
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug({
			title: 'ho scritto la query: ', 
			details: sql_check
		});
		
		log.debug({
			title: 'ho creato la query: ', 
			details: results_check
		});
		
		var serialiID =new Array(); // Diventa un array
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		serialiID.push(row.value.getValue(1)); //Aggiungo un elemento nell'array;
            log.debug('Seriale Presente: ' + row.value.getValue(1));
            return true; // Se non netto questo passaggio si ferma ad 1 resultato
	    });
		// --------------------------------------- //
		return serialiID;
	}
	
	function InserimentoSeriali(values){
		
		var sql_insert =
			"INSERT INTO customrecord_dl_seriali_provette ("+
					"custrecord_fk_ordine,			"+
					"custrecord_num_so,				"+
					"custrecord_rif_line_id,		"+
					"custrecord_trk_number,			"+
					"custrecord_seriale_provette)	"+
					values;
		
		log.debug({
			title: 'Ho scritto la query: ', 
			details: sql_insert
		});
		try {
			var results_ins = query.runSuiteQL({
	    	      query: sql_insert
	    	});
			
			log.debug({
				title: 'ho creato la query: ', 
				details: results_ins
			});
			return results_ins;
		} catch (e) {
		    log.error(e.name); 
		    return e;
		}
		
	}
	

	// email con gli errori:
	function Email_error(e, stage)
    {
        log.error('Stage: ' + stage + ' failed', e);

        var author = -5;
        var recipients = 'andrea.astarita@m3gcons.it';
        var subject = 'Map/Reduce script ' + runtime.getCurrentScript().id + ' failed for stage: ' + stage;
        var body = 'An error occurred with the following information:\n' +
                   'Error code: ' + e.name + '\n' +
                   'Error msg: ' + e.message;

        email.send({
            author: author,
            recipients: recipients,
            subject: subject,
            body: body
        });
    }
	
	// email con gli errori:
	function Send_Email_Duplicati(dup){
         
		 log.error('Duplicati: ' + dup);

         var author = -5;
         var recipients = 'andrea.astarita@m3gcons.it';
         var subject = 'Map/Reduce script ' + runtime.getCurrentScript().id;
         var body = 'Sono presenti i seguenti duplicati: '+dup;
         /*
         var body = 'An error occurred with the following information:\n' +
                    'Error code: ' + e.name + '\n' +
                    'Error msg: ' + e.message;
          */
         email.send({
             author: author,
             recipients: recipients,
             subject: subject,
             body: body
         });
     }
	
	 function handleErrorIfAny(summary)
     {
         var inputSummary = summary.inputSummary;
         var mapSummary = summary.mapSummary;
         var reduceSummary = summary.reduceSummary;

         if (inputSummary.error)
         {
             var e = error.create({
                 name: 'INPUT_STAGE_FAILED',
                 message: inputSummary.error
             });
             handleErrorAndSendNotification(e, 'getInputData');
         }

       //  handleErrorInStage('map', mapSummary);
       //  handleErrorInStage('reduce', reduceSummary);
     }
	
	
	
	
	
	
    /**
     * Marks the beginning of the Map/Reduce process and generates input data.
     *
     * @typedef {Object} ObjectRef
     * @property {number} id - Internal ID of the record instance
     * @property {string} type - Record type id
     *
     * @return {Array|Object|Search|RecordRef} inputSummary
     * @since 2015.1
     */
	 var ordini = '';
     var n_track = '';
     // Il parent ID ha sia il Value che il Text e devo scegliere quale assegnare, diversamente dai valori precedenti
     var parentId ='';
     var seriali ='';
     var stagId ='';
     var s_unici = '';
     var s_duplicati ='';
     
    function getInputData() {
    	var mySearch = search.create({
    		type: 'customrecord_dl_staging_seriali_so',
    		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
    		columns: [
    		          'custrecord_stag_parent_id',
    		          'custrecord_stag_num_ord',
    		          'custrecord_stag_ins_seriali',
    		          'custrecord_stag_log',
    		          'custrecord_stag_track_number',
    		          'custrecord_stag_linea_ordine']
    	});
    	
        // LANCIO LA QUERY DI STAGING:
        log.debug('LANCIO LA QUERY DI STAGING');
        
        var resultSet = mySearch.run();
	    var results = resultSet.getRange({
	        start: 0,
	        end: 1
	    });
	    
	    for (var i = 0; i < results.length; i++) {
    	 	
	    	ordini = results[i].getValue({
                name: 'custrecord_stag_num_ord'
            });
    	 	n_track = results[i].getValue({
                name: 'custrecord_stag_track_number'	
            });
    	 	parentId = results[i].getValue({
                name: 'custrecord_stag_parent_id'	
            });
    	 	
    	 	seriali = results[i].getValue({
                name: 'custrecord_stag_ins_seriali'	
            }).trim();
    	 	
    	 	linea_ordine = results[i].getValue({
                name: 'custrecord_stag_linea_ordine'	
            });
            
    		log.debug('seriali: ' + seriali);
    		//var seriali_v = seriali.replace(/\n/g, '","');
    		var seriali_v = "'"+seriali.replace(/\n/g, "','")+"'";
    		
    		// Rimuovo anche gli spazi:
    		var seriali_v2 = seriali_v.replace(/[^\x00-\x7F]/g,"");
    		var seriali_v = seriali_v2.replace(/\r/g,""); // FONDAMENTALE: RIMUOVE GLI SPAZI INVISIBILI
    		
    		/*
    		 * Cancello tutti i caratteri non ascii e quindi quelli nascosti:
    		 * 
    		.replace(/[\u{0080}-\u{FFFF}]/gu,"");
    		oppure
    		.replace(/[^\x00-\x7F]/g,"");
    		*/
    		
    		log.debug('seriali_v: ' + seriali_v);
    		
    		// LANCIO LA MEGA QUERY SUI SERIALI PRESENTI: 
    		var Seriali_Presenti = verificaSerialiMassiva(seriali_v, ordini, linea_ordine);
    		
    		log.debug({
    			title: 'Seriali_Presenti: ', 
    			details: Seriali_Presenti
    		});
    		
    		var seriali_arr = seriali.split("\n");
    		
    		// Ottengo solo i seriali che non sono presenti:
    		var seriali_buoni = arr_diff(Seriali_Presenti, seriali_arr);
    		// APPLICARE IL TRIM AD UN ARRAY:
    		seriali_buoni=seriali_buoni.map(Function.prototype.call, String.prototype.trim);
    		log.debug({
    			title: 'seriali_buoni: ', 
    			details: seriali_buoni
    		});
    		
    		
    		// ------ INSERIMENTO SERIALI ------------------------------- //
    		var DC =ordini.split("#")[1];
    		log.debug('DC: '+DC);	
    		
    		var Str_seriali_buoni=seriali_buoni.join("') VALUES ('"+parentId+"','"+ordini+"','"+linea_ordine+"','"+n_track+"','");
    		Str_seriali_buoni="VALUES ('"+parentId+"','"+ordini+"','"+linea_ordine+"','"+n_track+"','"+Str_seriali_buoni+"')";
    		
    		/*
    		 * PROVA CON IL CICLO: 
    		var ins_values='';
    		
    		for (var j = 0; j < seriali_buoni.length; j++) {
    			ins_values= ins_values + "VALUES ('','','','','')"
    		}
    		*/

			var Inserimento = InserimentoSeriali(Str_seriali_buoni);
			
			log.debug({
    			title: 'Inserimento: ', 
    			details: Inserimento
    		});



    		/*
    		for (var j = 0; j < seriali_buoni.length; j++) {
		    		// CREO I RECORD NELLA TABELLA DEI SERIALI DI LINEA:
		    	   var r_seriali = record.create({
		    			type: 'customrecord_dl_seriali_provette', 
		    			isDynamic: true
		    			});
		    	    log.debug('ho creato un record di linea');
		    	   
		    	        r_seriali.setValue('custrecord_fk_ordine', parentId);
		    	    	r_seriali.setValue('custrecord_seriale_provette', seriali_buoni[j]);
		    	    	r_seriali.setValue('custrecord_trk_number', n_track);
		    	    	r_seriali.setValue('custrecord_rif_line_id', linea_ordine);
		    	    	
		    	    	//r_seriali.setValue('name', (ordini + ' - '+arraySerialiBuoni[0].trim()));
		    	    	log.debug('Ho settato i campi');
		    	    	
		    	    	try {
		    				var r_serialiId = r_seriali.save();
		    			    log.debug('Record seriale creato. ', 'Id: ' + r_serialiId);
		    			    //alert('Ho popolato i seriali!')
		    			    //alert_seriali = alert_seriali + arraySerialiBuoni[0] + '\n';
		    			} catch (e) {
		    			    log.error(e.name);                
		    			}
		    		
		    		// Cambio il Name che in pratica è l'ID che vediamo sulla maschera:
		    		var seriali_load = record.load({
		    			type: 'customrecord_dl_seriali_provette', 
		    			id: r_serialiId,
		    			isDynamic: true,
		    		});
		    		//seriali_load.setValue('internalid', (DC + ' - '+ArraySeriali[i]));
		    		seriali_load.setValue({
		    		      fieldId: 'name',
		    		      value: DC + ' - '+ linea_ordine +' - '+ seriali_buoni[j].trim(),
		    		      enableSourcing: true,
		    		        ignoreMandatoryFields: true
		    		    });
		    		var salva_nuovo = seriali_load.save();
		    		log.debug('Record ID cambiato. ', 'Id: ' + salva_nuovo);
		    		
    		}
    		*/
    		// ------------------------------------------------------------------------- //
    		
    		
    		/*
    		var obj_Seriale={
    				ordine: ordini,
    				track_num: n_track,
    				line_num: linea_ordine,
    				seriali: seriali_buoni 
    		};
    		
    		log.debug({
    			title: 'obj_Seriale: ', 
    			details: obj_Seriale
    		});
    		
    		return obj_Seriale;
    		*/
            // QUESTO è IL GIUSTO RETURN: IN ALTRI MODI L'ARRAY NON VIENE PRESO!!!!
            return seriali_buoni;
		};
    	
    	
    }

    /**
     * Executes when the map entry point is triggered and applies to each key/value pair.
     *
     * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
     * @since 2015.1
     */
    function map(context) {
    	context.write({
            key: context.key,
            value: context.values.length
        });
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {

    }


    /**
     * Executes when the summarize entry point is triggered and applies to the result set.
     *
     * @param {Summary} summary - Holds statistics regarding the execution of a map/reduce script
     * @since 2015.1
     */
    function summarize(summary) {
    	 handleErrorIfAny(summary);
    }

    return {
        getInputData: getInputData,
        map: map,
        //reduce: reduce,
        summarize: summarize
    };
    
});
