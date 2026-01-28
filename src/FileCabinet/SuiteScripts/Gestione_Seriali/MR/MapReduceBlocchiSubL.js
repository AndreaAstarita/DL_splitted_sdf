/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/file', 'N/log', 'N/query', 'N/record', 'N/runtime', 'N/search', 'N/task/accounting/recognition','N/error','N/task'],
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
function(email, file, log, query, record, runtime, search, recognition, error, task) {
   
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
	
	
	function verificaSerialiMassiva(seriali, ordine, linea, operazione){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_seriale_provette" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_num_so = '"+ordine.trim()+"' AND "+
	        "  s.custrecord_rif_line_id = '"+linea.trim()+ "' AND "+
	        "  s.custrecord_seriale_provette IN ("+seriali+")"+
	        "  order by s.custrecord_seriale_provette " ; // Contiene tutti i seriali
		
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
		var serialiVal =new Array(); // Diventa un array
		
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		serialiID.push(row.value.getValue(0)); //Aggiungo un elemento nell'array;
    		serialiVal.push(row.value.getValue(1));
            //log.debug('id presente: '+row.value.getValue(0)+'\nSeriale Presente: ' + row.value.getValue(1));
            return true; // Se non netto questo passaggio si ferma ad 1 resultato
	    });
		// --------------------------------------- //
		
		if(operazione=='I'){
			return serialiVal;
		}
		else if(operazione=='A'){
			var IDVAL = new Array();
			IDVAL[0]=serialiID;
			IDVAL[1]=serialiVal;
			return IDVAL;
		}
	}
	
	function verificaWarningMassiva(seriali, ordine, linea_ordine){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_num_so, s.custrecord_rif_line_id, s.custrecord_seriale_provette " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_seriale_provette IN ("+seriali+") AND "+
	        "  NOT(s.custrecord_num_so = '"+ ordini+"' AND s.custrecord_rif_line_id = '"+linea_ordine+"')"+
	        "  order by s.custrecord_seriale_provette ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug({
			title: 'ho scritto la query di warning: ', 
			details: sql_check
		});
		log.debug({
			title: 'ho creato la query di warning: ', 
			details: results_check
		});
		
		var results_check = query.runSuiteQL({
  	      query: sql_check
		});
		var ArrWarning = new Array();
		//log.debug('ho creato la query di warning');
		var serialiID ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
	  		serialiID = row.value.getValue(0);
	  		SO = row.value.getValue(1);
	  		SO_line = row.value.getValue(2);
	  		seriale = row.value.getValue(3);
	  		ArrWarning.push(SO+' - '+SO_line+' - '+seriale);
	          //log.debug('Seriale Presente con diverso SO e linea: ' + SO+' - '+SO_line+' - '+seriale);
	          return true; 
	    });
		return ArrWarning;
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
	 
	 var lotto_seriali = 500;
	 
    function getInputData() {
    	var mySearch = search.create({
    		type: 'customrecord_dl_staging_seriali_so',
    		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
    		columns: ['custrecord_stag_parent_id',
    		          'custrecord_stag_num_ord',
    		          'custrecord_stag_track_number',
    		          'custrecord_stag_linea_ordine',
    		          'custrecord_stag_linea_ordine',
    		      	  'custrecord_stag_ins_seriali',
    		      	  'custrecord_dl_inserimento',
    		      	  'custrecord_dl_aggiornamento',
    		      	  'custrecord_dl_staging_rientrati',
    		      	  'custrecord_dl_staging_analizzati',
    		      	  'custrecord_dl_staging_danneggiati',
    		      	  'custrecord_dl_staging_fatturati',
    		      	  'custrecord_dl_staging_data_rientro',
    		      	  'custrecord_dl_staging_data_analisi',
    		      	  'custrecord_dl_evasione_ordine',
    		          'internalid'
    		          ]
    	});
    	
        // LANCIO LA QUERY DI STAGING:
        log.debug('LANCIO LA QUERY DI STAGING');
        
        var resultSet = mySearch.run();
	    var results = resultSet.getRange({
	        start: 0,
	        end: 1
	    });
	    
	    for (var i = 0; i < results.length; i++) {
    	 	
	    	stagID = results[i].getValue({
                name: 'internalid'
            });
	    	ordini = results[i].getValue({
                name: 'custrecord_stag_num_ord'
            });
	    	seriali = results[i].getValue({
                name: 'custrecord_stag_ins_seriali'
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
    	 	
    		log.debug('seriali: ' + seriali);
    		//log.debug('last_ser: ' + last_ser);
    		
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
    		
    		// COME FUNZIONA LO SPLICE:
    		/*
	    		let myFish = ['angel', 'clown', 'mandarin', 'sturgeon']
	    		let removed = myFish.splice(2)
	
	    		// myFish is ["angel", "clown"]
	    		// removed is ["mandarin", "sturgeon"]
    		*/
    		
    		// DEFINISCO LA VARIABILE CHE MI RESTITUIRà IL COMPORTAMENTO DELLA FUNZIONE DI VERIFICA
    		if(flag_ins==true && flag_agg==false){
    			var op='I';
    		}
    		else if(flag_ins==false && flag_agg==true){
    			var op='A';
    		}
    		
    		// LANCIO LA MEGA QUERY SUI SERIALI PRESENTI: metto come variabole il token dei seriali che ho appena creato
    		var Seriali_Presenti = verificaSerialiMassiva(seriali_v, ordini, linea_ordine, op);
    		
    		var warning = verificaWarningMassiva(seriali_v, ordini, linea_ordine);
    		
    		
    		log.debug({
    			title: 'Seriali_Presenti: ', 
    			details: Seriali_Presenti
    		});
    		
    		// CANCELLO GLI APICI SINGOLI:
    		
    		seriali_v = seriali_v.replace(/'/g,"");
    		log.debug({
    			title: 'seriali_v NO APICI: '+seriali_v
    		});
    		
    		
    		// SPLITTO DI NUOVO PER CREARE UN ARRAY:
    		
    		arr_seriali_v = seriali_v.split(',');
    		
    		
    		log.debug({
    			title: 'arr_seriali_v: ', 
    			details: arr_seriali_v
    		});
    		
    		// Array di input per la funzione di mapping:
    		var input_mapping = new Array();
    		input_mapping[0]=parentId;
    		input_mapping[1]=n_track;
    		input_mapping[2]=ordini;
    		input_mapping[3]=linea_ordine;
    		input_mapping[4]=evasione_ordine;
    		input_mapping[5]=rientrati;
    		input_mapping[6]=analizzati;
    		input_mapping[7]=danneggiati;
    		input_mapping[8]=fatturati;
    		input_mapping[9]=data_rientro;
    		input_mapping[10]=data_analisi;
    		input_mapping[11]=flag_ins;
    		input_mapping[12]=flag_agg;
    		input_mapping[13]=stagID;
    		
    		
    		
    		// ----------------------------- SUDDIVIDO I CASI IN 2 SEZIONI: INSERIMENTO E AGGIORNAMENTO --------------------- //
    		// ----- CASO 1: INSERIMENTO:
    		if(flag_ins==true && flag_agg==false){
    			log.debug('SONO IN INSERIMENTO');
    			// OTTENGO SOLO I SERIALI BUONI (quelli non presenti):
    			var seriali_buoni = arr_diff(Seriali_Presenti, arr_seriali_v);
            	// APPLICARE IL TRIM AD UN ARRAY:
            	seriali_buoni=seriali_buoni.map(Function.prototype.call, String.prototype.trim);
    			
        		log.debug({
        			title: 'seriali_buoni: ', 
        			details: seriali_buoni
        		});
        		
        		input_mapping[14]=seriali_buoni;
        		
        		
        		// AGGIUNGO ALL'ARRAY DEI SERIALI TUTTI I VALORI DI TESTATA:
        		// In questo modo non dovrò rifare la query quando il valore verrà letto nella funzione di map
        		//for (var i=0; i<seriali_buoni.length; i++) {
        			
        			//seriali_buoni[i] = seriali_buoni[i]+'--'+parentId+'--'+n_track+'--'+ordini+'--'+linea_ordine+'--'+evasione_ordine+'--'+rientrati+'--'+analizzati+'--'+danneggiati+'--'+fatturati+'--'+data_rientro+'--'+data_analisi+'--'+flag_ins+'--'+flag_agg+'--'+stagID;
        		//}
        		
        		// MODIFICO I RECORD DI STAGING:
        		// Modificare il flag ELABORATO nel record della tabella di staging appena elaborato:
            	var stag_load = record.load({
        			type: 'customrecord_dl_staging_seriali_so', 
        			id: stagID,
        			isDynamic: true,
        		});
            	
            	log.debug('Sto aggiornando la staging');
        		
            	
            	// SE UN SERIALE è GIà PRESENTE:
            	if(Seriali_Presenti[0]){
            		var seriali_presenti_str = Seriali_Presenti.join(',');
            		seriali_presenti_str = seriali_presenti_str.replace(/,/g,"\n");
            		// SE IL LOG è GIà POPOLATO:
            		if(stag_load.getValue({fieldId:'custrecord_stag_log'})){
            			stag_load.setValue({
                		      fieldId: 'custrecord_stag_log',
                		      value: stag_load.getValue({fieldId:'custrecord_stag_log'}) +'\n'+ seriali_presenti_str,
                		      enableSourcing: true,
                		      ignoreMandatoryFields: true
                		    });
            		}
            		else{
            			stag_load.setValue({
                		      fieldId: 'custrecord_stag_log',
                		      value: 'Non \u00E8 stato possibile inserire i seguenti seriali in quanto gi\u00E0 presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.'+'\n'+ seriali_presenti_str,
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
            		// SE NON HO NESSUN SERIALE BUONO: SETTO ELABORATO A YES PERCHè NON HO SERIALI DA ELABORARE.
            		if(!seriali_buoni[0]){
            			stag_load.setValue({
            			      fieldId: 'custrecord_stag_elaborato',
            			      value: true,
            			      enableSourcing: true,
            			        ignoreMandatoryFields: true
            			    });
            		}
            		// ------------------------------------------------------------------------------------------ //
            		
            		
            		//var salva_stag = stag_load.save();
    	    		//log.debug('Flag errore aggiornato. ', 'Id: ' + salva_stag);
            		
            	} // IF SERIALI PRESENTI
            	
            	log.debug({
        			title: 'Ho settato gli errori'
        		});
            	
            	if(warning[0]){
            	
            	// Per ogni warning devo aggiungere un flag ai seriali presenti:
            	for (var i=0; i<warning.length; i++) {
            		// SE L'ELEMENTO è PRESENTE NELL'ELENCO DEI WARNING:
        			if(seriali_buoni.indexOf(warning[i])!=-1){
        				var el_warn = seriali_buoni.indexOf(warning[i]);
        				// AGGIUNGO LA 'W' PER INDICARE CHE BISOGNA SETTARE IL FLAG
        				seriali_buoni[el_warn] = seriali_buoni[el_warn]+'-W';
        			}
        			//seriali_buoni[i] = seriali_buoni[i]+'--'+parentId+'--'+n_track+'--'+ordini+'--'+linea_ordine+'--'+evasione_ordine+'--'+rientrati+'--'+analizzati+'--'+danneggiati+'--'+fatturati+'--'+data_rientro+'--'+data_analisi+'--'+flag_ins+'--'+flag_agg+'--'+stagID;
        		}
            	
            	// RISETTO L'ARRAY DI INPUT PER LA FUNZIONE DI MAPPING:
            	input_mapping[14]=seriali_buoni;	
            		
            		
            		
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
            		// INSERISCO IL FLAG WARNING:
            		stag_load.setValue({
          		      fieldId: 'custrecord_dl_warning',
          		      value: true,
          		      enableSourcing: true,
          		      ignoreMandatoryFields: true
          		    });
            		
            		//var salva_stag = stag_load.save();
    	    		//log.debug('Flag warning aggiornato. ', 'Id: ' + salva_stag);
            		
    	    		log.debug({
            			title: 'Ho settato i warning'
            		});
            		
            	} // FINE WARNING
            	
            	
            	// Alla fine salvo il record di Staging una volta soltanto
            	var salva_stag = stag_load.save();
	    		log.debug('Ho salvato il record di Staging con errori o warning', 'Id: ' + salva_stag);
        		
            	
            	
            	/*
            	
            	// ------------------- NEL CASO NON CI SIA NEANCHE UN SERIALE BUONO: --------------- //
            	if(!seriali_buoni[0]){
            		log.debug('non ho seriali buoni');
            		// MODIFICO I RECORD DI STAGING:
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
                	// INSERISCO IL FLAG ERRORE:
            		stag_load.setValue({
          		      fieldId: 'custrecord_dl_errore',
          		      value: true,
          		      enableSourcing: true,
          		      ignoreMandatoryFields: true
          		    });
                	var salva_stag = stag_load.save();
            		log.debug('Tabella di staging aggiornata. ', 'Id: ' + salva_stag);
            	}
            	// ---------------------------------------------------------------------------- //
            	*/
	    		
	    		
	    		
    		} // FINE CASO 1
    		
    		// ------- CASO 2: AGGIORNAMENTO
    		else if(flag_ins==false && flag_agg==true){
    			log.debug('SONO IN AGGIORNAMENTO');
    			
    			var seriali_nuovi = arr_diff(Seriali_Presenti[1], arr_seriali_v);
        		// APPLICARE IL TRIM AD UN ARRAY:
    			seriali_nuovi=seriali_nuovi.map(Function.prototype.call, String.prototype.trim);
    			
    			// Converto in stringa per mettere nel log
    			var seriali_nuovi_str ='';
    				seriali_nuovi_str = seriali_nuovi.join(',');
    			seriali_nuovi_str = seriali_nuovi_str.replace(/,/g,"\n");
    			
    			// SE ESISTE ALMENO UN RECORD:
    			if(Seriali_Presenti[0][0]){
    				var seriali_buoni = new Array();
    				for (var i=0; i<Seriali_Presenti[0].length; i++) {
            			seriali_buoni[i] = Seriali_Presenti[0][i]+'--'+parentId+'--'+n_track+'--'+ordini+'--'+linea_ordine+'--'+evasione_ordine+'--'+rientrati+'--'+analizzati+'--'+danneggiati+'--'+fatturati+'--'+data_rientro+'--'+data_analisi+'--'+flag_ins+'--'+flag_agg+'--'+stagID;
            		}
    				// Se esiste almeno un seriale nuovo:
    				if(seriali_nuovi_str!=''){
    					var stag_load = record.load({
                			type: 'customrecord_dl_staging_seriali_so', 
                			id: stagID,
                			isDynamic: true,
                		});
                    	
                    	log.debug('Sto aggiornando la staging');
                		
                    	// Popolo il campo Log con i seriali già presenti
                    	if(stag_load.getValue({fieldId:'custrecord_stag_log'})){
                			stag_load.setValue({
                    		      fieldId: 'custrecord_stag_log',
                    		      value: stag_load.getValue({fieldId:'custrecord_stag_log'}) +'\n'+ seriali_nuovi_str,
                    		      enableSourcing: true,
                    		      ignoreMandatoryFields: true
                    		    });
                		}
                		else{
                			stag_load.setValue({
                  		      fieldId: 'custrecord_stag_log',
                  		      value: 'Non \u00E8 stato possibile aggiornare i seguenti seriali in quanto non presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.\n'+ seriali_nuovi_str,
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
                    	
                    	var salva_stag = stag_load.save();
                		log.debug('Tabella di staging aggiornata. ', 'Id: ' + salva_stag);
        				
    				} // FINE SE ESISTE ALMENO UN SERIALE NUOVO
    				
    				
    			} // Fine IF Seriali presenti
    			
    			else{ // Se invece i seriali tutti i seriali sono nuovi
    				log.debug('Tutti i seriali sono nuovi');
            		// MODIFICO I RECORD DI STAGING:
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
                	// Popolo il campo Log con i seriali già presenti
                	if(stag_load.getValue({fieldId:'custrecord_stag_log'})){
            			stag_load.setValue({
                		      fieldId: 'custrecord_stag_log',
                		      value: stag_load.getValue({fieldId:'custrecord_stag_log'}) +'\n'+ seriali_nuovi_str,
                		      enableSourcing: true,
                		      ignoreMandatoryFields: true
                		    });
            		}
            		else{
            			stag_load.setValue({
              		      fieldId: 'custrecord_stag_log',
              		      value: 'Non \u00E8 stato possibile aggiornare i seguenti seriali in quanto non presenti a sistema per l\'ordine di vendita e il riferimento di linea indicato.\n'+ seriali_nuovi_str,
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
                	
                	var salva_stag = stag_load.save();
            		log.debug('Tabella di staging aggiornata. ', 'Id: ' + salva_stag);
    			} // FINE IF SOLO SERIALI NUOVO
    			
    			// VIENE ASSEGNATO IL RECORD NELL'ARRAY CHE PASSO AL MAPPING
    			input_mapping[14]=seriali_buoni;
    		}
    		// -------------------------------------- FINE CASO AGGIORNAMENTO ------------------------------------------------------------------------ //
    		
    		
    		
    		// CREO UN ARRAY CHE COMPRENDE I CAMPI DELL'ARRAY DI INPUT
    		var arr_input_mappig = new Array();
    		arr_input_mappig[0]=input_mapping;
    		
    		
            // RESTITUISCO UN ARRAY: array con tutte le info necessarie
            return arr_input_mappig;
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
    	var ArrElement= context.value;
    	log.debug({
			title: 'ArrElement: ', 
			details: ArrElement
			});
    	
    	// IL VALORE RESTITUITO DEVE ESSERE SPEZZATO PER OTTENERE TUTTI I SINGOLI CAMPI DA INSERIRE NELLE LINEE DEI SERIALI:
    	
    	var parentId=ArrElement[0];
    	var n_track=ArrElement[1];
    	var ordini=ArrElement[2];
    	var linea_ordine=ArrElement[3];
    	var evasione_ordine=ArrElement[4];
    	var rientrati=ArrElement[5];
    	var analizzati=ArrElement[6];
    	var danneggiati=ArrElement[7];
    	var fatturati=ArrElement[8];
    	var data_rientro=ArrElement[9];
    	var data_analisi=ArrElement[10];
    	var flag_ins=ArrElement[11];
    	var flag_agg=ArrElement[12];
    	var stagID=ArrElement[13];
    	var valoreSer=ArrElement[14];
    	
    	
    	
    	// -------------------------------------------- //
    	log.debug('valoreSer:' + valoreSer);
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
    	
    	log.debug({
			title: 'flag_agg: ', 
			details: flag_agg
			});
    	log.debug({
			title: 'rientrati: ', 
			details: rientrati
			});
    	
    	log.debug({
			title: 'analizzati: ', 
			details: analizzati
			});
    	log.debug({
			title: 'danneggiati: ', 
			details: danneggiati
			});
    	log.debug({
			title: 'fatturati: ', 
			details: fatturati
			});
    	log.debug({
			title: 'evasione_ordine: ', 
			details: evasione_ordine
			});
    	
    	//  CASO 1: INSERIMENTO SERIALI -------------------------------------------------//
    	
    	if(flag_ins=='true' && flag_agg=='false'){
    		
    		log.debug('SONO IN INSERIMENTO');
    		// CASO DEI SERIALI DUPLICATI:
        	
        		// CREO I RECORD NELLA TABELLA DEI SERIALI DI TESTATA (perchè devo creare delle liste nel record di testata):
     		   var r_seriali = record.load({
     				type: 'customrecord_dl_ordini_provette', 
     				isDynamic: true,
     				id: parentId
     				});
     		   log.debug('ho caricato il record di testata');
     		   
     		// Create one line in the item sublist: IN LAVORAZIONE
     		  r_seriali.selectNewLine({
					   sublistId: 'item'
					   });
     		  r_seriali.setCurrentSublistValue({
					   sublistId: 'item', fieldId: 'item', value: '299'
					   });
     		  r_seriali.setCurrentSublistValue({
					   sublistId: 'item', fieldId: 'quantity', value: 1
					   });
     		   
     		   
     		   
     		   
        	        r_seriali.setValue('custrecord_fk_ordine', parentId);
        	    	r_seriali.setValue('custrecord_seriale_provette', valoreSer);
        	    	r_seriali.setValue('custrecord_trk_number', n_track);
        	    	r_seriali.setValue('custrecord_rif_line_id', linea_ordine);
        	    	r_seriali.setValue('custrecord_num_so', ordini);
        	    	r_seriali.setValue('custrecord_dl_num_evasione_ordine_linea', evasione_ordine);
        	    	log.debug('ho creato i campi principali');
        	    	
        	    	// Flag e Date: (passaggio dai valori di stringhe ai valori true e false)
        	    	if(rientrati=='true'){
        	    		r_seriali.setValue('custrecord_dl_rientrato', true);
        	    	}else{
        	    		r_seriali.setValue('custrecord_dl_rientrato', false);
        	    	}
        	    	if(analizzati=='true'){
        	    		r_seriali.setValue('custrecord_dl_analizzato', true);
        	    	}else{
        	    		r_seriali.setValue('custrecord_dl_analizzato', false);
        	    	}
        	    	if(danneggiati=='true'){
        	    		r_seriali.setValue('custrecord_dl_failed', true);
        	    	}else{
        	    		r_seriali.setValue('custrecord_dl_failed', false);
        	    	}
        	    	if(fatturati=='true'){
        	    		r_seriali.setValue('custrecord_dl_fatturato', true);
        	    	}else{
        	    		r_seriali.setValue('custrecord_dl_fatturato', false);
        	    	}
        	    	
        	    	log.debug('ho creato i flag');
        	    	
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
    	   			
        	    	log.debug('Ho settato i campi');
        	    	
        	    	try {
        				var r_serialiId = r_seriali.save();
        			    log.debug('Record seriale creato. ', 'Id: ' + r_serialiId);
        			    //alert('Ho popolato i seriali!')
        			    //alert_seriali = alert_seriali + arraySerialiBuoni[0] + '\n';
        			} catch (e) {
        			    log.error(e.name); 
        			    
        			    // SE PER QUALCHE MOTIVO IL SALVATAGGIO NON RIESCE, RESTITUISCO L'ULTIMO SERIALE E AL PROSSIMO GIRO RICOMINCIO DA QUESTO
        			 	var stag_load = record.load({
        	    			type: 'customrecord_dl_staging_seriali_so', 
        	    			id: stagID,
        	    			isDynamic: true,
        	    		});
        	        	
        	        	log.debug('Sto aggiornando la staging');
        	    		//seriali_load.setValue('internalid', (ordini + ' - '+ArraySeriali[i]));
        	        	stag_load.setValue({
        	    		      fieldId: 'custrecord_ultimo_seriale_elaborato',
        	    		      value: valoreSer,
        	    		      enableSourcing: true,
        	    		        ignoreMandatoryFields: true
        	    		});
        	        	var salva_stag = stag_load.save();
        	    		log.debug('salvataggio non riuscito ma ultimo seriale annotato');
        			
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
     	
        	//Send_Email_Duplicati(arraySerialiPresenti);
    	} // FINE CASO 1 ----------------------------------------------------------------------//
    	
    	
    	
    	// CASO 2: AGGIORNAMENTO SERIALI -----------------------------------------------------//
    	
    	else if(flag_ins=='false' && flag_agg=='true'){
    		log.debug('SONO IN AGGIORNAMENTO');
  		      
	    		// AGGIORNA I CAMPI NELLE LINEE DEI SERIALI:
	     		var seriali_load = record.load({
	   				type: 'customrecord_dl_seriali_provette', 
	   				id: valoreSer,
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
	   			
	   			if(rientrati=='true'){
	   				seriali_load.setValue('custrecord_dl_rientrato', true);
	   			}
	   			log.debug('rientrati');
	   			if(analizzati=='true'){
	   				seriali_load.setValue('custrecord_dl_analizzato', true);
	   			}
	   			log.debug('analizzati');
	   			if(danneggiati=='true'){
	   				seriali_load.setValue('custrecord_dl_failed', true);
	   			}
	   			log.debug('danneggiati');
	   			if(fatturati=='true'){
	   				seriali_load.setValue('custrecord_dl_fatturato', true);
	   			}
	   			
	   			log.debug('fatturati');
	   			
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
    		
    	} // FINE CASO 2
    	
		 context.write({
	        key: stagID,
	        value: 1
	    });
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {
    	log.debug('Sono in REDUCE:');
    	var stagID = context.key;
    	var ultimo = context.value;
    	
    	log.debug({
			title: 'stagID: ', 
			details: stagID
			});
    	log.debug({
			title: 'ultimo: ', 
			details: ultimo
			});
    	
    	
    	// MODIFICO I RECORD DI STAGING:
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
		log.debug('Tabella di staging aggiornata. ', 'Id: ' + salva_stag);
    	
    }


    /**
     * Executes when the summarize entry point is triggered and applies to the result set.
     *
     * @param {Summary} summary - Holds statistics regarding the execution of a map/reduce script
     * @since 2015.1
     */
    function summarize(summary) {
    	 handleErrorIfAny(summary);
    	 
    	 var mySearch = search.create({
     		type: 'customrecord_dl_staging_seriali_so',
     		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
     		columns: ['custrecord_stag_parent_id',
     		          ]
     	});
     	
         // LANCIO LA QUERY DI STAGING:
         log.debug('LANCIO LA QUERY DI STAGING DAL SUMMARIZE');
         
         var resultSet = mySearch.run();
 	    var results = resultSet.getRange({
 	        start: 0,
 	        end: 1
 	    });
 	   log.debug('results[0]: ',results[0]);
 	   
 	   
 	   // SE ESISTE ANCORA UN ELEMENTO CHE NON è STATO ELABORATO....  
 	   if(results[0]) {
 		  log.debug('ESISTE UN RECORD CON ELABORATO = NO');
 		  const mapReduceScriptId = 'customscript_mapreduce_blocchi_staging';

 		    // Create a map/reduce task
 		    //
 		    // Update the deploymentId parameter to use the script ID of
 		    // the deployment record for your map/reduce script
 		    var mrTask = task.create({
 		        taskType: task.TaskType.MAP_REDUCE,
 		        scriptId: mapReduceScriptId,
 		        deploymentId: 'customdeploy_mapreduce_blocchi_staging'
 		    });

 		    // Submit the map/reduce task
 		    var mrTaskId = mrTask.submit();

 		   log.debug({
 				title: 'mrTaskId: ', 
 				details: mrTaskId
 				});
 		  
 		    // Check the status of the task, and send an email if the
 		    // task has a status of FAILED
 		    //
 		    // Update the authorId value with the internal ID of the user
 		    // who is the email sender. Update the recipientEmail value
 		    // with the email address of the recipient.
 		  /*
 		   var taskStatus = task.checkStatus(mrTaskId);
 		  
 		    if (taskStatus.status === 'FAILED') {
 		        const authorId = -5;
 		        const recipientEmail = 'andrea.astarita@m3gcons.it';
 		        email.send({
 		            author: authorId,
 		            recipients: recipientEmail,
 		            subject: 'Failure executing map/reduce job!',
 		            body: 'Map reduce task: ' + mapReduceScriptId + ' has failed.'
 		        });
 		    } // IF status == FAILED
 		    */
 	   } // IF SU results[0]
    	else{
    		log.debug('NON HO ALTRI RECORD DI STAGING CON elaborato = no. ESCO DAL CICLO DEI TASK ');
    	} 
    	 
    }

    return {
    	
        getInputData: getInputData,
        map: map,
        reduce: reduce,
        summarize: summarize
    };
    
});
