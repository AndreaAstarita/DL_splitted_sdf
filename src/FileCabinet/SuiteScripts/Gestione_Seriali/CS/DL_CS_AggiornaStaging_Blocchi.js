/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/log', 'N/query', 'N/record', 'N/ui/dialog','N/https', 'N/url'],
/**
 * @param {currentRecord} currentRecord
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {dialog} dialog
 */
function(currentRecord, log, query, record, dialog, https,urlMod) {
    
    /**
     * Function to be executed after page is initialized.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.mode - The mode in which the record is being accessed (create, copy, or edit)
     *
     * @since 2015.2
     */
    function pageInit(scriptContext) {
    	
    }

    /**
     * Function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @since 2015.2
     */
    function fieldChanged(scriptContext) {

    }

    /**
     * Function to be executed when field is slaved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     *
     * @since 2015.2
     */
    function postSourcing(scriptContext) {

    }

    /**
     * Function to be executed after sublist is inserted, removed, or edited.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function sublistChanged(scriptContext) {

    }

    /**
     * Function to be executed after line is selected.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function lineInit(scriptContext) {

    }

    /**
     * Validation function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @returns {boolean} Return true if field is valid
     *
     * @since 2015.2
     */
    function validateField(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is committed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateLine(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is inserted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateInsert(scriptContext) {

    }

    /**
     * Validation function to be executed when record is deleted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateDelete(scriptContext) {

    }

    /**
     * Validation function to be executed when record is saved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @returns {boolean} Return true if record is valid
     *
     * @since 2015.2
     */
    function saveRecord(scriptContext) {

    }
    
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
    
    function aggiorna_staging(){
    	log.debug('entro in AggiornaStaging');
		
    		var cRec = currentRecord.get();
    		var internalID = cRec.id;
    		var lista_seriali = cRec.getValue({ fieldId: 'custrecord_lista_seriali'});
    		var track_number = cRec.getValue({ fieldId: 'custrecordtrack_number'});
    		var linea_ordine = cRec.getValue({ fieldId: 'custrecord_linea_ordine'});
    		var subsidiary = cRec.getValue({ fieldId: 'custrecord_dl_subsidiary'});
    		var n_evasione_ordine = cRec.getValue({ fieldId: 'custrecord_fk_fullfillment'});
    		var rientrati = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_rientrati'});
    		var analizzati = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_analizzati'});
    		var danneggiati = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_danneggiati'});
    		var fatturati = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_fatturati'});
    		var data_rientro = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_data_rientro'});
    		var data_analisi = cRec.getValue({ fieldId: 'custrecord_dl_aggiorna_data_analisi'});
    		
    		log.debug('subsidiary: '+subsidiary);
    		
    		
    		log.debug('definisco le variabili');
    		log.debug('definisco la lista seriali:' + lista_seriali);
    		var quantita = cRec.getValue({ fieldId: 'custrecord_quantita_item'});
			
			var quantita_ordinata = cRec.getValue({ fieldId: 'custrecord_quantita_ordinata'});
			//var SO = cRec.getValue({ fieldId: 'custrecord_num_ordine'});
			//var ItemFul = cRec.getValue({ fieldId: 'custrecord_fk_fullfillment'});
			
			
			var n_ordine = cRec.getText({ fieldId: 'custrecord_num_ordine'});
			log.debug('n_ordine: '+n_ordine);
			var DC =n_ordine.split("#")[1];
			log.debug('DC: '+DC);
			
			// Controllo che la quantità inserita dal magazziniere sia inferiore alla quantità ordinata
			if(parseInt(quantita) > parseInt(quantita_ordinata)){
				log.debug('Sono dentro IF: '+ (parseInt(quantita) > parseInt(quantita_ordinata)));
    			//alert('Attenzione! Il campo QUANTIT\xC0 non pu\u00F2 essere maggiore del campo QUANTIT\xC0 ORDINATA.\n'
    				//	+'Non puoi inserire pi\u00F9 seriali dei campioni ordinati.');
				alert('Warning! The QUANTITY field cannot be greater than the ORDERED QUANTITY  field. \n'
			    + 'You cannot enter more serials than the ordered samples.');
				return false;
			}
			
    		
    		// Se il campo textarea con la lista dei seriali ï¿½ popolato, allora popola i figli:
    		if(lista_seriali){
    			var ArraySeriali = lista_seriali.split("\n");
    			log.debug('ho splittato i seriali');
    			
    			
    			// CONTROLLO QUANTITï¿½:
        		log.debug('ArraySeriali.length: '+ ArraySeriali.length);
        		log.debug('quantita: '+ quantita);
        		
        		if(parseInt(ArraySeriali.length) != parseInt(quantita)){
        			log.debug('Sono dentro IF: '+ (parseInt(ArraySeriali.length) != parseInt(quantita)));
        			//alert('Attenzione! Il numero di seriali che immetti deve essere uguale al campo QUANTIT\xC0.\n'
        				//	+'Hai inserito '+ArraySeriali.length+ ' seriali, ma dovrebbero essere '+quantita);
        			alert('Warning! The number of serials you enter must be equal to the QUANTITY field. \n'
        	        + 'You entered ' + ArraySeriali.length + ' serial, but they should be ' + quantita);
        			
        			return false;
        		}
        		// FINE CONTROLLO QUANTITï¿½
    			
				var serialiPresenti = 0;
				// Query per verificare il numero di seriali:
				var sql =
	    	        "SELECT " +
	    	        "  count(s.id)" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	    	        " FROM " +
	    	        "  customrecord_dl_seriali_provette as s" +
	    	        " WHERE " +
	    	        "  s.custrecord_fk_ordine = "+ internalID;
				
				var results = query.runSuiteQL({
		    	      query: sql
		    	});
		    	// Per usare una query bisogna usare la funzione iterator()
		    	results.iterator().each(function(row) {
		    		serialiPresenti = row.value.getValue(0);
		            log.debug('Conteggio: ' + row.value.getValue(0));
		            return true;
			    });
				// --------------------------------------- //
				
		    	/*
		    	// CONTROLLO SULLE QUANTITà ORDINATE 
		    	if((parseInt(serialiPresenti) + parseInt(quantita)) > parseInt(quantita_ordinata)){
		    		alert('Attenzione! Il numero di seriali che immetti sommato al numero di seriali gi\u00E0 presenti non pu\u00F2 superare la QUANTIT\xC0 ORDINATA\n'
        					+'Hai inserito '+ArraySeriali.length+ ' seriali, \n'
        					+'sono gi\u00E0 presenti '+serialiPresenti+' seriali\n'
        					+'e la QUANTIT\xC0 ORDINATA \u00E8 di '+quantita_ordinata);
        			return false;
		    	}
				*/
		    	
		    	 
		    	// CONTROLLO SUI DUPLICATI:
		    	ArraySeriali = ArraySeriali.map(Function.prototype.call, String.prototype.trim);
	            log.debug('Array splittato. ', 'ArraySeriali: ' + ArraySeriali);
	            var s_unici = getUnique(ArraySeriali);
	            
	            var seriali_duplicati = arr_diff(s_unici, ArraySeriali);
	            /*
	             * alert('la differenza tra i seriali: -'+ seriali_duplicati[0]+'-');
            	
	            log.debug({
	    			title: 'la differenza tra i seriali: ', 
	    			details: seriali_duplicati
	    			});
	            */
	            if (seriali_duplicati[0]) {
	            	alert('ATTENTION:\n You have entered the following serial numbers several times: \n'+ seriali_duplicati);
	            	return false;
	            }
	            
	            //var seriali_unici = s_unici.join("\n");
		    	
	            var DC =n_ordine.split("#")[1];
	    		log.debug('DC: '+DC);
	            
	            
	            // ------------------------------ SUDDIVISIONE DEI SERIALI IN BLOCCHI: ------------------------- //
	    		var lotto_seriali = 500;
	    		var lotti = new Array();
	    		var k=0;
	    		var L_tot = s_unici.length;
	    		log.debug('L_tot: '+L_tot);
	    		//alert('L_tot: '+L_tot);
            	
	    		// LA PRIMA SUDDIVISIONE VIENE FATTA FUORI DAL CICLO:
	    		lotti[1]=s_unici.splice(lotto_seriali);
	    		lotti[0]=s_unici;
	    		var tot_elements=lotti[0].length;
	    		log.debug('tot_elements: '+tot_elements);
	    		//alert('tot_elements: '+tot_elements);
	    		var i=2;
	    		// Solo se il secondo elemento è popolato vado avanti con la tokenizzazione:
	    		if(lotti[1].length!=0){
	    			// Comincio da 2*lotto_seriali perchè il primo step lo ho già implementato fuori dal ciclo
		    		for (var k=(2*lotto_seriali); k<L_tot; k=k+lotto_seriali){
		    			lotti[i]=lotti[i-1].splice(lotto_seriali);
		    			//alert('Lotto '+i+':\n '+lotti[i]);
		    			i++;
		    		}
	    		}else{
	    			lotti.pop();
	    		}
	    		
	    		/*
	    		while (parseInt(tot_elements) <= parseInt(L_tot)) {
	    			lotti[i]=lotti[i-1].splice(lotto_seriali);
	    			alert('Lotto '+i+':\n '+lotti[i]);
	    			i++;
	    			tot_elements = parseInt(tot_elements) + parseInit(lotto_seriali);
	    			alert('tot_elements '+i+':\n '+tot_elements);
	    		}
	    		*/
	    		
	    		//alert('lotti: '+lotti);
	    		
	    		log.debug({
	    			title: 'lotti: ', 
	    			details: lotti
	    		});
	    		
	    		//var seriali_unici = s_unici.join("\n");
	    		
	    		// ------------------------------ FINE SUDDIVISIONE DEI SERIALI -------------------------------- //
	    		
	    		alert('--------------- SERIAL UPDATE PROCEDURE STARTED ---------------');
	    		
	    		
	    		var s_lotto='';
	    		for (var j=0; j<lotti.length; j++) {
	    			// Creo la stringa di ogni record di staging:
	    			s_lotto = lotti[j].join("\n");
	    			
	    			// POPOLO LA TABELLA DI STAGING:
					var r_seriali = record.create({
						type: 'customrecord_dl_staging_seriali_so', 
						isDynamic: true
						});
	            	r_seriali.setValue('custrecord_stag_parent_id', internalID);
	            	r_seriali.setValue('custrecord_stag_ins_seriali', s_lotto);
	            	r_seriali.setValue('custrecord_stag_track_number', track_number);
	            	r_seriali.setValue('custrecord_stag_num_ord', DC);
	            	r_seriali.setValue('custrecord_stag_linea_ordine', linea_ordine);
	            	r_seriali.setValue('custrecord_dl_evasione_ordine', n_evasione_ordine);
	            	// Flag e Date:
	    	    	r_seriali.setValue('custrecord_dl_staging_rientrati', rientrati);
	    	    	r_seriali.setValue('custrecord_dl_staging_analizzati', analizzati);
	    	    	r_seriali.setValue('custrecord_dl_staging_danneggiati', danneggiati);
	    	    	r_seriali.setValue('custrecord_dl_staging_fatturati', fatturati);
	    	    	r_seriali.setValue('custrecord_dl_evasione_ordine', n_evasione_ordine);
		   			
	    	    	r_seriali.setValue('custrecord_dl_staging_subsidiary', subsidiary);
	            	log.debug('Assegno Subsidiary: ', r_seriali.getValue({fieldId:'custrecord_dl_staging_subsidiary'}));
	            	
	            	// SONO IN AGGIORNAMENTO: quindi il flag inserimento deve essere a true:
	            	r_seriali.setValue('custrecord_dl_aggiornamento', true);

	    	    	if(data_rientro){
		   				log.debug('ho la data rientro');
		   				r_seriali.setValue('custrecord_dl_staging_data_rientro', data_rientro);
		   			}
		   			if(data_analisi){
		   				log.debug('ho la data analisi');
		   				r_seriali.setValue('custrecord_dl_staging_data_analisi', data_analisi);
		   			}
	            	
	            	//r_seriali.setValue('custrecord_rif_so', SO);
	            	//r_seriali.setValue('custrecordrif_if', ItemFul);
	            	
					try {
						var r_serialiId = r_seriali.save();
					    log.debug('Record seriale creato. ', 'Id: ' + r_serialiId);
					    //alert('Tabella di staging popolata!\n Hai inserito il lotto '+j+' di seriali contenente i seriali:\n '+s_lotto);
					} catch (e) {
					    log.error(e.name);                
					}
	    			
	    			
	    		}
	    		//alert('Tabella di staging aggiornata!\n Hai aggiornato '+quantita+' seriali a fronte di una quantit\u00E0 ORDINATA di '+quantita_ordinata);
	    		alert('Updated staging table! \n You have updated '+ quantita +' serials against an ORDERED QUANTITY of '+quantita_ordinata);
    		} // IF Seriali
    		
    		
	// ----------------------------------- LANCIO LA RESTLET CHE RICHIAMA LA FUNZIONE MAP/REDUCE ---------------------------------- //
	log.debug({
		title: 'Richiamo la RESTLET:'
		});
	try {
		//var dataFromRestlet = https
		//SANDBOX:
		//.get('/app/site/hosting/restlet.nl?script=1410&deploy=1');
		// PRODUZIONE:
		//.get('/app/site/hosting/restlet.nl?script=1403&deploy=1');
		
		// LINK RELATIVO: evita di dover fare la modifica da sandbox a produzione
		var url = urlMod.resolveScript({
            scriptId: 'customscript_dl_rl_chiama_mapreduce',
            deploymentId: 'customdeploy_dl_rl_chiama_mapreduce',
            returnExternalUrl: false,
            params: {parametername: 'value'}
          });
		alert('collegamento script chiamata:'+url);
         // CHIAMO LA RESTLET:
          var dataFromRestlet = https.get({url: url});
		
		console.log(dataFromRestlet.body);
		//alert('Il processo di Aggiornamento seriali \u00E8 iniziato. Verranno aggiornati a sistema '+quantita+' seriali a fronte di una quantit\u00E0 ordinata di '+quantita_ordinata);
		alert('The Serial Update process has started. Serial '+ quantita +' system will be updated against an ORDERED QUANTITY of '+ quantita_ordinata);
	} catch (e) {
	    log.error(e.name);
	    //alert('Il processo di aggiornamento seriali \u00E8 gi\u00E0 stato avviato da un altro utente:\n '+e.name +
	    	//	'\n Si prega di attendere il termine del processo prima di avviarne un altro.');
	    alert('The serial update process has already been started by another user: \n '+ e.name +
	    '\n Please wait for the process to finish before starting another one.');
	}
	
	log.debug({
		title: 'dataFromRestlet:', 
		details: dataFromRestlet
		});			
	
	
	
	
		/* RICHIAMO LA RESTLET IN MODO DINAMICO: EVITO PROBLEMI QUANDO PASSO IN PRODUZIONE
		 * 
		 * 
		 * var url = urlMod.resolveScript({
                scriptId: 'customscript196',
                deploymentId: 'customdeploy1',
                returnExternalUrl: true,
                params: {parametername: 'value'}
              });

             
              var response = https.get({url: url});

		 * 
		 * 
		 * */
	
	
	
	
	// ----------------------------------- FINE LANCIO DEL MAP/REDUCE ------------------------------------- //
    		
  }
    

    return {
        pageInit: pageInit,
        aggiorna_staging: aggiorna_staging
        /*fieldChanged: fieldChanged,
        postSourcing: postSourcing,
        sublistChanged: sublistChanged,
        lineInit: lineInit,
        validateField: validateField,
        validateLine: validateLine,
        validateInsert: validateInsert,
        validateDelete: validateDelete,
        saveRecord: saveRecord */
    };
    
});
