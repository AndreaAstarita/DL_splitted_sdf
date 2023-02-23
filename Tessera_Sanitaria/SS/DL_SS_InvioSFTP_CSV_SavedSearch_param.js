/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/file', 'N/search','N/sftp','N/log','N/runtime'],
/**
 * @param {file} file
 * @param {search} search
 */
function(file, search, sftp, log, runtime) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
	
	// Funzione che genera il CSV:
	function Crea_CSV(mySearch){
		var campiSearch = mySearch.columns;
		// inizializzo la variabile
		var csvFile = '';
		
		// Creazione di intestazione per il file CSV in base alle colonne della SavedSearch:
		var intestazione = '';
		var campi = new Array();
		for (var i = 0; i < campiSearch.length; i++) {
		      intestazione += campiSearch[i].label+';'
		      campi[i]=campiSearch[i].name;
		}
		
		// Creazione iteratore per restituire il risultato della query
    	var mySearchResultSet = mySearch.run();
    	log.debug('Results...',mySearchResultSet)
    	// Inizializzo la variabile righe:
		var righe ='';
		mySearchResultSet.each(iterator);
 			
 			function iterator(resultObject){
 				for (var i = 0; i < campiSearch.length; i++){
 					var nfield = resultObject.getValue({
					 					name: campi[i]
					 				 })
					// Pulizia campi:
 					var nfield_temp = nfield.replace(/\n/g," "); 
 					var nfield = nfield_temp.replace(/\r/g," "); 
 		    		
 				//Get value returned for Internal ID
	 				 righe += nfield +';';
				};
				righe +='\n';
 				return true;
 				
 			}
    	
		//Add each result as a new line on CSV
		csvFile +=intestazione+'\n'+ righe;
		return csvFile;
	}
	
	
    function execute(scriptContext) {
    	
    	var scriptObj = runtime.getCurrentScript();
    	log.debug('Script parameter of custscript1: ' + scriptObj.getParameter({name: 'custscript_saved_search_id'}));
    	
    	var Saved_search_id = scriptObj.getParameter({name: 'custscript_saved_search_id'});
    	
    	
    	
    	var mySearch = search.load({
    		id: Saved_search_id
    	})
    	
    	/*
    	var campiSearch = mySearch.columns;
		log.debug({
		    			title: 'col0: ', 
		    			details: mySearch.columns[0].label
		    		});
		// Creazione di intestazione per il file CSV in base alle colonne della SavedSearch:
		var intestazione = '';
		var campi = new Array();
		for (var i = 0; i < campiSearch.length; i++) {
		      intestazione += campiSearch[i].label+';'
		      campi[i]=campiSearch[i].name;
		}
		//Run saved search
    	var mySearchResultSet = mySearch.run();
    	log.debug('Results...',mySearchResultSet)
    	
		var righe ='';
		
    	//Headers of CSV File separated by commas and ends with a new line (\r\n)
		var csvFile = '';

        mySearchResultSet.each(iterator);
 			
 			function iterator(resultObject){
 				for (var i = 0; i < campiSearch.length; i++){
 					var nfield = resultObject.getValue({
					 					name: campi[i]
					 				 })
 					var nfield_temp = nfield.replace(/\n/g," "); 
 					var nfield = nfield_temp.replace(/\r/g," "); 
 		    		
 				//Get value returned for Internal ID
	 				 righe += nfield +';';
				};
				righe +='\n';
 				return true;
 				
 			}
    	
    	
		
		//Add each result as a new line on CSV
		csvFile +=intestazione+'\n'+ righe;
		*/
    	
    	var csvFile = Crea_CSV(mySearch);
    	
		//Variable for datetime
		var date = new Date();
		
		//Creation of file
    		var fileObj = file.create({
					//To make each file unique and avoid overwriting, append date on the title
					name: 'Saved Search Result - ' + date.toLocaleDateString() +'.csv',
					fileType: file.Type.CSV,
					contents: csvFile,
					description: 'This is a CSV file.',
					encoding: file.Encoding.UTF8,
					folder: 3119
    		});
		
		//Save the CSV file
		var fileId = fileObj.save()
    		log.debug('File ID...',fileId)
    		
		// Load the same file to ensure it was saved correctly
	    fileObj = file.load({
	        id: fileId
	    });
		
	    log.debug({
			title: 'CSV Salvato:', 
			details: fileObj
		});
	    
	    try {
            
            var myPwdGuid = "97ee1c0293e64811a5185774af42f049";
            var myHostKey = "AAAAB3NzaC1yc2EAAAADAQABAAABAQC87HcO9gLm2Cgth7bfdZnOH11rFtGSujOz7kvwDLCv4LjIaE4SwtNA8Fiv7VHls32ZzGvKKF85VLqcu7fdD/x2xUXIGDcz3zYZ9AaGNDrzenmJRXYKlwrJNQQilGTMlwiUtWYG3OQYogTOYUCDKXSMcLDGYFucdNnL3AKLc8uk32dROlPiaGpf3e8MRkboS5yXoM9cn0s9tGQ4opT8gJA5gcDw9sNhyHAvhzdS78rFCC5XsB6nP6p/qEcsiW+XMP45IioVfbhY4UcCxI5/CqaRMw6qpqtnxmPxayaKkXDDcRmVbtJIDHUhduRrIvEvkhQtG1NGcs842xGgtdESmJ85";
            var connection = sftp.createConnection({
                username: 'Andrea',
                passwordGuid: myPwdGuid,
                url: '151.3.83.220',
                port: 22,
                //directory: 'pub/example',
                hostKey: myHostKey
            });

            connection.upload({
            	directory: 'Andrea',
                filename: 'Saved Search Result - ' + date.toLocaleDateString() +'.csv',
                file: fileObj,
                replaceExisting: true
            });
            
            log.debug({
    			title: 'connection.upload:', 
    			details: connection.upload
    		});
           
    	}catch (e) {
            log.debug('Connessione non riuscita');
            log.error(e.message);
        }
    }

    return {
        execute: execute
    };
    
});
