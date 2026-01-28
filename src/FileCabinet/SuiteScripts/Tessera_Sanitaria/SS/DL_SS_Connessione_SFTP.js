/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/sftp', 'N/file', 'N/search','N/log'],

function(sftp, file, search,log) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
    function execute(scriptContext) {
    	try {
            
            var myPwdGuid = "130bfcd6fc9f42a7958f556d28e293ce";
            var myHostKey = "AAAAB3NzaC1yc2EAAAADAQABAAABAQC87HcO9gLm2Cgth7bfdZnOH11rFtGSujOz7kvwDLCv4LjIaE4SwtNA8Fiv7VHls32ZzGvKKF85VLqcu7fdD/x2xUXIGDcz3zYZ9AaGNDrzenmJRXYKlwrJNQQilGTMlwiUtWYG3OQYogTOYUCDKXSMcLDGYFucdNnL3AKLc8uk32dROlPiaGpf3e8MRkboS5yXoM9cn0s9tGQ4opT8gJA5gcDw9sNhyHAvhzdS78rFCC5XsB6nP6p/qEcsiW+XMP45IioVfbhY4UcCxI5/CqaRMw6qpqtnxmPxayaKkXDDcRmVbtJIDHUhduRrIvEvkhQtG1NGcs842xGgtdESmJ85";
            var connection = sftp.createConnection({
                username: 'Andrea',
                passwordGuid: myPwdGuid,
                url: '151.3.83.220',
                port: 22,
                //directory: 'pub/example',
                hostKey: myHostKey
            });

            var uploadFile = file.load({
                id: '57332'
            });
            
            connection.upload({
            	directory: 'Andrea',
                filename: 'prova2.txt',
                file: uploadFile,
                replaceExisting: true
            });
            
            
            /*
            var file_da_SFTP = connection.download({
                directory: 'pub/example',
                filename: 'readme.txt'
            });
            
            log.debug({
				title: 'connection: ', 
				details: connection
			});
            
            log.debug({
				title: 'file_da_SFTP: ', 
				details: file_da_SFTP
			});
            
            file_da_SFTP.folder = -10;    // Corrisponde alla cartella "Attachment to Receive"
            var fileId = file_da_SFTP.save()
    		log.debug('File ID...',fileId)
             */
    	}catch (e) {
            log.debug('Connessione non riuscita');
            log.error(e.message);
        }
    }

    return {
        execute: execute
    };
    
});
