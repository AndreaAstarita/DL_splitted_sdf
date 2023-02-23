/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/file', 'N/search','N/sftp','N/log'],
/**
 * @param {file} file
 * @param {search} search
 */
function(file, search, sftp, log) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
    function execute(scriptContext) {
    	var mySearch = search.load({
    		id: '1648'
    	})
    	
		//Run saved search
    	var mySearchResultSet = mySearch.run();
    	log.debug('Results...',mySearchResultSet)
		
		//Headers of CSV File separated by commas and ends with a new line (\r\n)
		var csvFile = 'ID;Name;Email;Phone;Primary Contact;[NExIL] Gender (Custom);Balance;Billing Address;Country Code\r\n';

		//Iterate through each result
		mySearchResultSet.each(iterator);
			
			function iterator(resultObject){
				
				//Get value returned for Internal ID
				var internalid = resultObject.getValue({
					name: 'entityid'
				})
				log.debug({
					title: 'ID: ', 
					details: internalid
				});
				
				//Get value returned for Item ID
                var nome = resultObject.getValue({
					name: 'altname'
				})
				log.debug({
					title: 'Name: ', 
					details: nome
				});
                
				//Get value returned for Average Cost
                var email = resultObject.getValue({
					name: 'Email'
				})
				log.debug({
					title: 'Email: ', 
					details: email
				});
				
				
				var phone = resultObject.getValue({
					name: 'phone'
				})
				var primaryContact = resultObject.getValue({
					name: 'contact'
				})
				var gender = resultObject.getValue({
					name: 'custentity_nexil_sc_gender'
				})
				var balance = resultObject.getValue({
					name: 'balance'
				})
				var billAddress = resultObject.getValue({
					name: 'billaddress'
				})
				// RIMUOVO TUTTI GLI 'a capo' per evitare salti di riga (è necessario riassegnare le variabili!!)
				var billAddress2 = billAddress.replace(/\n/g," "); 
				var billAddress = billAddress2.replace(/\r/g," "); 
	    		
				log.debug({
					title: 'Billing Address: ', 
					details: billAddress
				});
                
				var countryCode = resultObject.getValue({
					name: 'countrycode'
				})
				log.debug({
					title: 'Country Code: ', 
					details: countryCode
				});
				
				//Add each result as a new line on CSV
				csvFile += internalid+';'+nome+';'+email+';'+phone+';'+primaryContact+';'+gender+';'+balance+';'+billAddress+';'+countryCode+'\r\n';
				return true;
				
			}
		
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
            
            var myPwdGuid = "037408e9324942a6863983a262ae4e1f";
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
