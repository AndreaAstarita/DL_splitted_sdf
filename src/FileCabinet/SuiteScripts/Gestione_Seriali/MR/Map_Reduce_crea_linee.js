/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/log', 'N/query', 'N/search','N/file','N/runtime','N/record'],
/**
 * @param {email} email
 * @param {log} log
 * @param {query} query
 * @param {search} search
 * @param {file} file
 * @param {runtime} runtime
 */
function(email, log, query, search, file, runtime, record) {
   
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
	
	
	function verificaSeriali(seriale, ordine){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_seriale_provette = '"+ seriale.trim()+"' AND "+
	        "  s.custrecord_num_so = '"+ordine.trim()+"'";
		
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
	
	
	
	
	
	
	// email con gli errori:
	function Send_Email_Errori(e, stage){
         
		 log.error('Stage: ' + stage + ' failed', e);

         var author = -5;
         var recipients = 'notify@company.com';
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
	
	
    function getInputData() {
    	/*
    	// Non chiarissimo:
    	if (context.isRestarted)   {
    	    log.debug('GET_INPUT isRestarted', 'YES');   }
    	else
    	  {
    	    log.debug('GET_INPUT isRestarted', 'NO');   }
    	*/
    	return search.create({
    		type: 'customrecord_dl_staging_seriali_so',
    		filters: [['custrecord_stag_elaborato', search.Operator.IS, false]], 
    		columns: ['custrecord_stag_parent_id',
    		          'custrecord_stag_num_ord',
    		          'custrecord_stag_ins_seriali',
    		          'custrecord_stag_log',
    		          'custrecord_stag_track_number'],
    		title: 'Staging search'
    	});
    }

    /**
     * Executes when the map entry point is triggered and applies to each key/value pair.
     *
     * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
     * @since 2015.1
     */
    
    /* EXAMPLE USE OF JSON DATA:
     * 
     * var text = '{ "employees" : [' +
           '{ "firstName":"John" , "lastName":"Doe" },' +
           '{ "firstName":"Anna" , "lastName":"Smith" },' +
           '{ "firstName":"Peter" , "lastName":"Jones" } ]}';
		var obj = JSON.parse(text);
		var firstEmp = obj.employees[1].firstName + " " + obj.employees[1].lastName;
     */
    
    
    
    
    
    function map(context) {
    	
    	   var searchResult = JSON.parse(context.value);
    	   // log.debug('Risultato Query getInputData: ', + searchResult);
    	   log.debug({
   			title: 'Risultato Query getInputData: ', 
   			details: searchResult
   			});
    	   
           var stagingId = searchResult.id;
           
           // Sintassi per estrarre i valori da un JSON:
           var seriali = searchResult.values.custrecord_stag_ins_seriali;
           //log.debug('seriali: ' + seriali);
           log.debug({
      			title: 'seriali: ', 
      			details: seriali
      			});
           var ordini = searchResult.values.custrecord_stag_num_ord;
           log.debug({
     			title: 'ordini: ', 
     			details: ordini
     			});
           var n_track = searchResult.values.custrecord_stag_track_number;
           log.debug({
    			title: 'n_track: ', 
    			details: n_track
    			});
           // Il parent ID ha sia il Value che il Text e devo scegliere quale assegnare, diversamente dai valori precedenti
           var parentId = searchResult.values.custrecord_stag_parent_id.value;
           log.debug({
    			title: 'parentId: ', 
    			details: parentId
    			});
           
           var ArraySeriali = seriali.split("\n");
           // TRim elementi array:
           ArraySeriali = ArraySeriali.map(Function.prototype.call, String.prototype.trim);
           
           log.debug('Array splittato. ', 'ArraySeriali: ' + ArraySeriali);
           
           //var s_duplicati = duplicati_array(ArraySeriali); // Valore da inviare via email per notificare i valori duplicati
           //var s_unici = deduplica(ArraySeriali); // Array senza duplicatida usare nel programma
           
           var s_unici = getUnique(ArraySeriali);
           
           
           var s_duplicati =arr_diff(s_unici, ArraySeriali);
           
           log.debug('Array deduplicato. ', 's_unici: ' + s_unici);
           
           var arraySerialiBuoni = new Array();
           var arraySerialiScarti = new Array();
           var ck_seriali ='';
           
           // Controllo che i seriali non siano già presenti con la combinazione del SO+seriale
           for (var i=0; i<s_unici.length; i++){
        	   ck_seriali='';
        	   ck_seriali = verificaSeriali(s_unici[i], ordini);
        	   // CASO 1: Esistono già delle combinazioni seriali + ordini: 
        	   // Messaggio di errore e popolazione Array Scarti
        	   if(ck_seriali!=''){
        		   log.debug('La combinazione di SO:'+ordini+ ' e seriale: ' + s_unici[i] + 'è già presente.');
        		   arraySerialiScarti.push(s_unici[i].trim());
        	   }
        	   
        	   // CASO 2: la combinazione seriali + ordini è nuova:
        	   // popolazione Array Buoni
        	   else{
        		   arraySerialiBuoni.push(s_unici[i].trim());
        		   log.debug('La combinazione di SO:'+ordini+ ' e seriale: ' + s_unici[i] + 'è nuova e va inserita.');
        		   
        		// CREO I RECORD NELLA TABELLA DEI SERIALI DI LINEA:
        		   var r_seriali = record.create({
        				type: 'customrecord_dl_seriali_provette', 
        				isDynamic: true
        				});
        		    log.debug('ho creato un record di linea');
        		   
           	        r_seriali.setValue('custrecord_fk_ordine', parentId);
           	    	r_seriali.setValue('custrecord_seriale_provette', s_unici[i].trim());
           	    	r_seriali.setValue('custrecord_trk_number', n_track);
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
        			      value: ordini + ' - '+s_unici[i].trim(),
        			      enableSourcing: true,
        			        ignoreMandatoryFields: true
        			    });
        			var salva_nuovo = seriali_load.save();
        			log.debug('Record ID cambiato. ', 'Id: ' + salva_nuovo);
        	   } // Chiusura Else
           }
           
           log.debug('Controllo seriali effettuato. ', 'arraySerialiBuoni: ' + arraySerialiBuoni);
          
           var ArrayTot=new Array();
           
           ArrayTot[0] = ordini;
           ArrayTot[1] = n_track;
           ArrayTot[2] = arraySerialiBuoni;
           ArrayTot[3] = parentId;
           
           //applyLocationDiscountToInvoice(invoiceId);

           log.debug({
   			title: 'ArrayTot: ', 
   			details: ArrayTot
   			});
          
           
           context.write({
               key: stagingId,
               value: ArrayTot
           });
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {
    	 log.debug('Entro nel Reduce: ');
    	
    	 log.debug({
 			title: 'key:', 
 			details: context.key
 			});
    	 log.debug({
  			title: 'value:', 
  			details: context.value
  			});
 	
    	 
    	 
    	// Risultati della query Map:
    	var searchResultReduce = JSON.parse(context.value);
 	    // log.debug('Risultato Query getInputData: ', + searchResult);
 	    log.debug({
			title: 'Risultato Query Map: ', 
			details: searchResultReduce
			});
 	   
        var stagingId = searchResult.id;
        
        // Sintassi per estrarre i valori da un JSON:
        var serialiMap = searchResultReduce.values.custrecord_stag_ins_seriali;
        //log.debug('seriali: ' + seriali);
        log.debug({
   			title: 'seriali: ', 
   			details: serialiMap
   			});
        var ordiniMap = searchResultReduce.values.custrecord_stag_num_ord;
        log.debug({
  			title: 'ordini: ', 
  			details: ordiniMap
  			});
        var n_trackMap = searchResultReduce.values.custrecord_stag_track_number;
        log.debug({
 			title: 'n_track: ', 
 			details: n_trackMap
 			});
        
        var parentIdMap = searchResultReduce.values.custrecord_stag_parent_id;
        log.debug({
 			title: 'parentIdMap: ', 
 			details: parentIdMap
 			});
        
        
        
        var ArraySerialiMap = serialiMap.split("\n");
        
        log.debug('Array splittato Reduce. ', 'ArraySerialiMap: ' + ArraySerialiMap);
    	
        // Creazione Record Seriali
        for (var j=0; j<ArraySerialiMap.length; j++){
			log.debug('Indice ciclo seriali: ' + j);
	        var r_seriali = record.create({
				type: 'customrecord_dl_seriali_provette', 
				isDynamic: true
				});
	        r_seriali.setValue('custrecord_fk_ordine', parentIdMap);
	    	r_seriali.setValue('custrecord_seriale_provette', ArraySerialiMap[j]);
	    	r_seriali.setValue('custrecord_trk_number', n_trackMap);
	    	r_seriali.setValue('name', (ordiniMap + ' - '+ArraySerialiMap[j]));
	    	
	    	try {
				var r_serialiId = r_seriali.save();
			    log.debug('Record seriale creato. ', 'Id: ' + r_serialiId);
			    //alert('Ho popolato i seriali!')
			    alert_seriali = alert_seriali + ArraySeriali[i] + '\n';
			} catch (e) {
			    log.error(e.name);                
			}
        }
    	
    }


    /**
     * Executes when the summarize entry point is triggered and applies to the result set.
     *
     * @param {Summary} summary - Holds statistics regarding the execution of a map/reduce script
     * @since 2015.1
     */
    function summarize(summary) {
    	// Log details about the script's execution.
        log.audit({
            title: 'Usage units consumed',
            details: context.usage
        });
        log.audit({
            title: 'Concurrency',
            details: context.concurrency
        });
        log.audit({
            title: 'Number of yields',
            details: context.yields
        });
    }

    return {
        getInputData: getInputData,
        map: map,
        //reduce: reduce,
       //summarize: summarize
    };
    
});
