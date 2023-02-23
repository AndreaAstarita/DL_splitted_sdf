/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/file', 'N/log', 'N/query', 'N/record', 'N/runtime', 'N/search', 'N/task/accounting/recognition','N/error'],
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
function(email, file, log, query, record, runtime, search, recognition, error) {
   
	function EuropeoAnglosassone(dataSearch){
		log.debug('dataSearch: ' + dataSearch);
		var cmdArray = dataSearch.split("/");
		for (var i = 0; i < cmdArray.length; i++){
			  msgText = cmdArray[i];
		}
		newDate= String(cmdArray[1]+'/'+cmdArray[0]+'/'+cmdArray[2]);
		log.debug('newDate: ' + newDate);
		
		return newDate;
	}
	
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
	
	function verificaWarning(seriale, ordini, linea_ordine){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_num_so, s.custrecord_rif_line_id, s.custrecord_seriale_provette " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_seriale_provette = '"+ seriale.trim()+"' AND "+
	        "  NOT(s.custrecord_num_so = '"+ ordini+"' AND s.custrecord_rif_line_id = '"+linea_ordine+"')"+
	        "  order by s.custrecord_seriale_provette ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		var ArrWarning = new Array();
		log.debug('ho creato la query di warning');
		var serialiID ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		serialiID = row.value.getValue(0);
    		SO = row.value.getValue(1);
    		SO_line = row.value.getValue(2);
    		seriale = row.value.getValue(3);
    		ArrWarning.push(SO+' - '+SO_line+' - '+seriale);
            log.debug('Seriale Presente con diverso SO e linea: ' + row.value.getValue(0));
            return true; 
	    });
		// --------------------------------------- //
		return ArrWarning;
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
         var recipients = /*'andrea.astarita@m3gcons.it',*/'andrea.warlock@gmail.com';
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
             Email_error(e, 'getInputData');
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
	 // Definisco tutte le variabili in testa in modo che non vengano sovrascritte su una query null:
	 var ordini = '';
     var n_track = '';
     // Il parent ID ha sia il Value che il Text e devo scegliere quale assegnare, diversamente dai valori precedenti
     var parentId ='';
     var seriali ='';
     var stagId ='';
     var s_unici = '';
     var s_duplicati ='';
     
     var flag_ins =false;
     var flag_agg=false;
	 var rientrati=false;
	 var analizzati=false;
	 var danneggiati=false;
	 var fatturati= false;
	 var data_rientro='';
	 var data_analisi='';
	 var evasione_ordine='';
	 
    function getInputData() {
    	var mySearch = search.create({
    		type: 'customrecord_dl_staging_seriali_so',
    		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
    		columns: [
    		          'custrecord_stag_parent_id',
    		          'custrecord_stag_num_ord',
    		          'custrecord_stag_ins_seriali',
    		          'custrecord_stag_log',
    		          'custrecord_stag_track_number']
    	});
    	
       
        
        // LANCIO LA QUERY DI STAGING:
        log.debug('LANCIO LA QUERY DI STAGING');
        
        var resultSet = mySearch.run();
	    var results = resultSet.getRange({
	        start: 0,
	        end: 1
	    });
	    
	    log.debug({
			title: 'results: ', 
			details: results
			});
	    
	    
	    for (var i = 0; i < results.length; i++) {
    	 	/*
	    	ordini = results[i].getValue({
                name: 'custrecord_stag_num_ord'
            });
    	 	n_track = results[i].getValue({
                name: 'custrecord_stag_track_number'	
            });
    	 	parentId = results[i].getValue({
                name: 'custrecord_stag_parent_id'	
            });
    	 	*/
    	 	seriali = results[i].getValue({
                name: 'custrecord_stag_ins_seriali'	
            }).trim();
            
    		log.debug('seriali: ' + seriali);
    		/*
    		var ArraySeriali = seriali.split("\n");
            // TRim elementi array:
            ArraySeriali = ArraySeriali.map(Function.prototype.call, String.prototype.trim);
            log.debug('Array splittato. ', 'ArraySeriali: ' + ArraySeriali);
            s_unici = getUnique(ArraySeriali);
            s_duplicati =arr_diff(s_unici, ArraySeriali);
            log.debug('Array deduplicato. ', 's_unici: ' + s_unici);
            */
            // QUESTO è IL GIUSTO RETURN: IN ALTRI MODI L'ARRAY NON VIENE PRESO!!!!
            return seriali.split("\n");
		};
    	
    	
    }

    /**
     * Executes when the map entry point is triggered and applies to each key/value pair.
     *
     * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
     * @since 2015.1
     */
    function map(context) {
    	log.debug('SONO NEL MAPPING:');
    	
    	var valorek= context.key;
    	log.debug({
			title: 'valorek: ', 
			details: valorek
			});
    	var valoreSer= context.value;
    	log.debug({
			title: 'valoreSer: ', 
			details: valoreSer
			});
    	
    	// Rilancio la query con solo i valori di testata:
    	var mySearch = search.create({
    		type: 'customrecord_dl_staging_seriali_so',
    		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
    		columns: ['custrecord_stag_parent_id',
    		          'custrecord_stag_num_ord',
    		          'custrecord_stag_track_number',
    		          'custrecord_stag_linea_ordine',
    		      	  'custrecord_dl_inserimento',
    		      	  'custrecord_dl_aggiornamento',
    		      	  'custrecord_dl_staging_rientrati',
    		      	  'custrecord_dl_staging_analizzati',
    		      	  'custrecord_dl_staging_danneggiati',
    		      	  'custrecord_dl_staging_fatturati',
    		      	  'custrecord_dl_staging_data_rientro',
    		      	  'custrecord_dl_staging_data_analisi',
    		      	  'custrecord_dl_evasione_ordine',
    		          'internalid']
    	});
    	
    	// LANCIO LA QUERY DI STAGING:
        log.debug('LANCIO LA QUERY DI STAGING');
        
        var resultSet = mySearch.run();
	    var results = resultSet.getRange({
	        start: 0,
	        end: 1
	    });
	    log.debug({
			title: 'results: ', 
			details: results
			});
	    
    	for (var i = 0; i < results.length; i++) {
    		stagID = results[i].getValue({
                name: 'internalid'
            });
    	 	ordini = results[i].getValue({
                name: 'custrecord_stag_num_ord'
            });
    	 	n_track = results[i].getValue({
                name: 'custrecord_stag_track_number'	
            });
    	 	parentId = results[i].getValue({
                name: 'custrecord_stag_parent_id'	
            });
    	 	linea_ordine = results[i].getValue({
                name: 'custrecord_stag_linea_ordine'	
            });
    	 	// FLAG AGGIORNAMENTO/INSERIMENTO:
    	 	flag_ins = results[i].getValue({
                name: 'custrecord_dl_inserimento'	
            });
    	 	flag_agg = results[i].getValue({
                name: 'custrecord_dl_aggiornamento'	
            });
    	 	// FLAG AGGIUNTIVI + DATE + IF
    	 	rientrati = results[i].getValue({
                name: 'custrecord_dl_staging_rientrati'	
            });
    	 	analizzati = results[i].getValue({
                name: 'custrecord_dl_staging_analizzati'	
            });
    	 	danneggiati = results[i].getValue({
                name: 'custrecord_dl_staging_danneggiati'	
            });
    	 	fatturati = results[i].getValue({
                name: 'custrecord_dl_staging_fatturati'	
            });
    	 	
    	 	data_rientro = results[i].getValue({
                name: 'custrecord_dl_staging_data_rientro'	
            });
    	 	data_analisi = results[i].getValue({
                name: 'custrecord_dl_staging_data_analisi'	
            });
    	 	
    	 	evasione_ordine = results[i].getValue({
                name: 'custrecord_dl_evasione_ordine'	
            });
    	}
    	// -------------------------------------------- //
    	
    	log.debug('ordini:' + ordini);
    	// ATTENZIONE: I LOG DELLE DATE DEVONO ESSERE SCRITTI IN details, altrimenti non vengono letti.
    	log.debug({
			title: 'data_rientro: ', 
			details: data_rientro
			});
    	log.debug({
			title: 'data_analisi: ', 
			details: data_analisi
			});
    	
    	var SerialiPresenti = '';
    	
    	// CONFRONTO COMBINAZIONE SERIALI-ORDINI CON TUTTI QUELLI GIà PRESENTI A SISTEMA
    	ck_seriali = verificaSeriali(valoreSer, ordini,linea_ordine);
    	log.debug('ho fatto il check:' + ck_seriali);
    	log.debug('SO: '+ordini+ ' linea ordine: '+linea_ordine+' seriale: ' + valoreSer);
		
    	
    	//  CASO 1: INSERIMENTO SERIALI -------------------------------------------------//
    	
    	if(flag_ins==true && flag_agg==false){
    		
    		log.debug('SONO IN INSERIMENTO');
    		// CASO DEI SERIALI DUPLICATI:
        	if(ck_seriali!=''){
     		   log.debug('La combinazione di SO:'+ordini+ ' linea ordine '+linea_ordine+' e seriale: ' + valoreSer + 'è già presente.');
     		   SerialiPresenti=ordini+' - '+linea_ordine+' - '+valoreSer;
     		   //arraySerialiScarti.push(s_unici[i].trim());
     	    }
        	else{
        		// CREO I RECORD NELLA TABELLA DEI SERIALI DI LINEA:
     		   var r_seriali = record.create({
     				type: 'customrecord_dl_seriali_provette', 
     				isDynamic: true
     				});
     		    log.debug('ho creato un record di linea');
     		   
        	        r_seriali.setValue('custrecord_fk_ordine', parentId);
        	    	r_seriali.setValue('custrecord_seriale_provette', valoreSer);
        	    	r_seriali.setValue('custrecord_trk_number', n_track);
        	    	r_seriali.setValue('custrecord_rif_line_id', linea_ordine);
        	    	r_seriali.setValue('custrecord_num_so', ordini);
        	    	r_seriali.setValue('custrecord_dl_num_evasione_ordine_linea', evasione_ordine);
        	    	log.debug('ho creato i campi principali');
        	    	
        	    	// Flag e Date:
        	    	r_seriali.setValue('custrecord_dl_rientrato', rientrati);
        	    	r_seriali.setValue('custrecord_dl_analizzato', analizzati);
        	    	r_seriali.setValue('custrecord_dl_failed', danneggiati);
        	    	r_seriali.setValue('custrecord_dl_fatturato', fatturati);
        	    	
        	    	log.debug('ho creato i flag');
        	    	
        	    	// SETTARE LE DATE COME new Date, altrimenti non verranno lette come date
    	   	    	if(data_rientro){
    	   	    		var d_data_rientro= new Date(data_rientro);
    	   	    		log.debug({
    		   				title: 'new data_rientro: ', 
    		   				details: d_data_rientro
    		   				});
    	   	    	}
    	   	    	if(data_analisi){
    	   	    		var d_data_analisi= new Date(data_analisi);
    	   	    		log.debug({
    		   				title: 'new data_analisi: ', 
    		   				details: d_data_analisi
    		   				});
    	   	    	}
        	    	
        	    	
        	    	
        	    	//r_seriali.setValue('custrecord_dl_data_rientro', new Date(data_rientro));
        	    	//r_seriali.setValue('custrecord_dl_data_analisi', new Date(data_analisi));
        	    	//r_seriali.setValue('custrecord_dl_num_evasione_ordine_linea', evasione_ordine);
    	   			
        	    	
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
     			//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
     			seriali_load.setValue({
     			      fieldId: 'name',
     			      value: ordini + ' - '+ linea_ordine +' - '+ valoreSer.trim(),
     			      enableSourcing: true,
     			        ignoreMandatoryFields: true
     			    });
     			var salva_nuovo = seriali_load.save();
     			log.debug('Record ID cambiato. ', 'Id: ' + salva_nuovo);
     			
        	}// FINE ELSE
        	
        	// Lancio la query di Warning:
        	var warning= new Array();
        	warning = verificaWarning(valoreSer,ordini,linea_ordine);
        	
        	// Modificare il flag ELABORATO nel record della tabella di staging appena elaborato:
        	var stag_load = record.load({
    			type: 'customrecord_dl_staging_seriali_so', 
    			id: stagID,
    			isDynamic: true,
    		});
        	log.debug('Sto aggiornando la staging');
    		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
        	stag_load.setValue({
    		      fieldId: 'custrecord_stag_elaborato',
    		      value: true,
    		      enableSourcing: true,
    		        ignoreMandatoryFields: true
    		    });
        	// SE UN SERIALE è GIà PRESENTE:
        	if(SerialiPresenti){
        		// SE IL LOG è GIà POPOLATO:
        		if(stag_load.getValue({fieldId:'custrecord_stag_log'})){
        			stag_load.setValue({
            		      fieldId: 'custrecord_stag_log',
            		      value: stag_load.getValue({fieldId:'custrecord_stag_log'}) +'\n'+ SerialiPresenti,
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		else{
        			stag_load.setValue({
            		      fieldId: 'custrecord_stag_log',
            		      value: 'Non \u00E8 stato possibile inserire i seguenti seriali in quanto gi\u00E0 presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.\n'+ SerialiPresenti,
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		
        		// INSERISCO IL FLAG ERRORE:
        		stag_load.setValue({
      		      fieldId: 'custrecord_dl_errore',
      		      value: true,
      		      enableSourcing: true,
      		      ignoreMandatoryFields: true
      		    });
        		
        	} // IF SERIALI PRESENTI
        	
        	// SE UN SERIALE è GIà PRESENTE CON DIVERSO SO O LINEA SO:
        	if(warning[0]){
        		log.debug('Ho un warning!!');
        		// SE IL LOG è GIà POPOLATO:
        		if(stag_load.getValue({fieldId:'custrecord_dl_log_warning'})){
        			stag_load.setValue({
            		      fieldId: 'custrecord_dl_log_warning',
            		      value: stag_load.getValue({fieldId:'custrecord_dl_log_warning'}) +'\n'+ warning.join("\n"),
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		else{
        			stag_load.setValue({
            		      fieldId: 'custrecord_dl_log_warning',
            		      value: 'I seguenti seriali sono gi\u00E0 presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato:\n'+ warning.join("\n"),
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		// INSERISCO IL FLAG ERRORE:
        		stag_load.setValue({
      		      fieldId: 'custrecord_dl_warning',
      		      value: true,
      		      enableSourcing: true,
      		      ignoreMandatoryFields: true
      		    });
        		
        	} // FINE IF WARNING
        
    		var salva_stag = stag_load.save();
    		log.debug('Flag aggiornato. ', 'Id: ' + salva_stag);
    		
    		
    		
    		// ------------------------------------------------------- //
        	
        	//Send_Email_Duplicati(arraySerialiPresenti);
    	} // FINE CASO 1 ----------------------------------------------------------------------//
    	
    	
    	
    	// CASO 2: AGGIORNAMENTO SERIALI -----------------------------------------------------//
    	
    	else if(flag_ins==false && flag_agg==true){
    		log.debug('SONO IN AGGIORNAMENTO');
  		   
    		// CASO DEI SERIALI DUPLICATI:
        	if(ck_seriali!=''){
     		   log.debug('La combinazione di SO:'+ordini+ ' linea ordine '+linea_ordine+' e seriale: ' + valoreSer + 'è già presente.');
     		   // arraySerialiPresenti.push(ordini+' - '+linea_ordine+' - '+valoreSer);
     		
     		   
	    		// AGGIORNA I CAMPI NELLE LINEE DEI SERIALI:
	     		var seriali_load = record.load({
	   				type: 'customrecord_dl_seriali_provette', 
	   				id: ck_seriali,
	   				isDynamic: true,
	   			});
	     		log.debug('ho aperto il record');
	     		
	   			seriali_load.setValue('custrecord_fk_ordine', parentId);
	   			//seriali_load.setValue('custrecord_seriale_provette', valoreSer);
	   			if(n_track){
	   				seriali_load.setValue('custrecord_trk_number', n_track);
	   			}
	   			seriali_load.setValue('custrecord_rif_line_id', linea_ordine);
	   			seriali_load.setValue('custrecord_num_so', ordini);
	   			if(evasione_ordine){
	   				seriali_load.setValue('custrecord_dl_num_evasione_ordine_linea', evasione_ordine);
	   			}
	   			log.debug('ho finito i campi standard');
	   			
	   			// Inserimento dei check:
	   			if(rientrati){
	   				seriali_load.setValue('custrecord_dl_rientrato', rientrati);
	   			}
	   			if(analizzati){
	   				seriali_load.setValue('custrecord_dl_analizzato', analizzati);
	   			}
	   			if(danneggiati){
	   				seriali_load.setValue('custrecord_dl_failed', danneggiati);
	   			}
	   			if(fatturati){
	   				seriali_load.setValue('custrecord_dl_fatturato', fatturati);
	   			}
	   			
	   			log.debug('ho finito i flag');
	   			
	   			// SETTARE LE DATE COME new Date, altrimenti non verranno lette come date
	   	    	if(data_rientro){
	   	    		var d_data_rientro= new Date(EuropeoAnglosassone(data_rientro));
	   	    		log.debug({
		   				title: 'new data_rientro: ', 
		   				details: d_data_rientro
		   				});
	   	    	}
	   	    	if(data_analisi){
	   	    		var d_data_analisi= new Date(EuropeoAnglosassone(data_analisi));
	   	    		log.debug({
		   				title: 'new data_analisi: ', 
		   				details: d_data_analisi
		   				});
	   	    	}
	   	    	
	   			// Inserimento date: USARE SEMPRE QUESTA DICITURA, altrimenti le date danno problemi.
	   			if(data_rientro){
	   				log.debug('ho la data rientro');
	   				seriali_load.setValue('custrecord_dl_data_rientro', d_data_rientro);
	   			}
	   			if(data_analisi){
	   				log.debug('ho la data analisi');
	   				seriali_load.setValue('custrecord_dl_data_analisi', d_data_analisi);
	   			}
	   			
	   			log.debug('ho finito le date');
	   			
	   			try {
    				var r_serialiId = seriali_load.save();
    			    log.debug('Record seriale AGGIORNATO. ', 'Id: ' + r_serialiId);
    			    //alert('Ho popolato i seriali!')
    			    //alert_seriali = alert_seriali + arraySerialiBuoni[0] + '\n';
    			} catch (e) {
    			    log.error(e.name);                
    			}
     		   
    			log.debug('ho aggiornato i seriali');
    			
    			
	     		// Modificare il flag ELABORATO nel record della tabella di staging appena elaborato:
	           	var stag_load = record.load({
	       			type: 'customrecord_dl_staging_seriali_so', 
	       			id: stagID,
	       			isDynamic: true,
	       		});
	           	log.debug('Sto aggiornando la staging');
	       		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
	           	stag_load.setValue({
	       		      fieldId: 'custrecord_stag_elaborato',
	       		      value: true,
	       		      enableSourcing: true,
	       		      ignoreMandatoryFields: true
	       		});
	           	var salva_stag = stag_load.save();
	    		log.debug('Flag aggiornato. ', 'Id: ' + salva_stag);
	    		
	           	log.debug('ho cambiato i flag elaborato');
     	    }
        	else{
        		log.debug('La combinazione di SO:'+ordini+ ' linea ordine '+linea_ordine+' e seriale: ' + valoreSer + ' NON ESISTE nel DB.');
        		var seriale_assente=ordini+'-'+linea_ordine+'-'+valoreSer;
        		// Modificare il flag ELABORATO nel record della tabella di staging appena elaborato:
        		var stag_load = record.load({
	       			type: 'customrecord_dl_staging_seriali_so', 
	       			id: stagID,
	       			isDynamic: true,
	       		});
        		// SE IL LOG è GIà POPOLATO:
        		if(stag_load.getValue({fieldId:'custrecord_stag_log'})){
        			stag_load.setValue({
            		      fieldId: 'custrecord_stag_log',
            		      value: stag_load.getValue({fieldId:'custrecord_stag_log'}) +'\n'+ seriale_assente,
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		else{
        			stag_load.setValue({
            		      fieldId: 'custrecord_stag_log',
            		      value: 'Non \u00E8 stato possibile aggiornare i seguenti seriali in quanto non presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.\n'+ seriale_assente,
            		      enableSourcing: true,
            		      ignoreMandatoryFields: true
            		    });
        		}
        		// INSERISCO IL FLAG ERRORE:
        		stag_load.setValue({
      		      fieldId: 'custrecord_dl_errore',
      		      value: true,
      		      enableSourcing: true,
      		      ignoreMandatoryFields: true
      		    });
        		
        		
        		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
	           	stag_load.setValue({
	       		      fieldId: 'custrecord_stag_elaborato',
	       		      value: true,
	       		      enableSourcing: true,
	       		      ignoreMandatoryFields: true
	       		});
	         
	           	
	           	var salva_stag = stag_load.save();
	    		log.debug('Flag aggiornato. ', 'Id: ' + salva_stag);
	    		
	           	log.debug('ho cambiato i flag elaborato');
        		
        	} // ELSE DEL CHECK DI AGGIORNAMENTO
        	
    	} // FINE CASO 2
    	
    	return stagID;
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {
    	var stagId= context.value;
    	log.debug({
			title: 'stagId: ', 
			details: stagId
			});
    	
    	var stag_load = record.load({
   			type: 'customrecord_dl_staging_seriali_so', 
   			id: stagID,
   			isDynamic: true,
   		});
		// SE IL LOG è GIà POPOLATO:
		if(stag_load.getValue({fieldId:'custrecord_stag_log'})== "Non \u00E8 stato possibile aggiornare i seguenti seriali in quanto non presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.\n"
			|| stag_load.getValue({fieldId:'custrecord_stag_log'})=="I seguenti seriali sono gi\u00E0 presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato:\n"){
			stag_load.setValue({
    		      fieldId: 'custrecord_stag_log',
    		      value: '',
    		      enableSourcing: true,
    		      ignoreMandatoryFields: true
    		    });
		}
		// SE IL LOG è GIà POPOLATO:
		if(stag_load.getValue({fieldId:'custrecord_dl_log_warning'})== "I seguenti seriali sono gi\u00E0 presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato:\n"){
			stag_load.setValue({
    		      fieldId: 'custrecord_dl_log_warning',
    		      value: '',
    		      enableSourcing: true,
    		      ignoreMandatoryFields: true
    		    });
		}
		var salva_stag = stag_load.save();
		log.debug('Flag aggiornato. ', 'Id: ' + salva_stag);
		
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
