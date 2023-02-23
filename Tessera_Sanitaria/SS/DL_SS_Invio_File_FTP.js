/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/file', 'N/log', 'N/sftp'],
/**
 * @param {file} file
 * @param {log} log
 * @param {sftp} sftp
 */
function(file, log, sftp) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
    function execute(scriptContext) {
	    const myPwdGuid = "e0688f84b5094fa99503dde8adcc03c4";
	    const myHostKey = "AAAAB3NzaC1yc2EAAAADAQABAAABgQC+fhg/akaATKOk67Rb3hiOYhlEZdUgdsZn8vbdkpRFqUDBomN2g4DE3Mbpu78YmIS0E0CNJ7oylOqHQHnIUxRrNtcCbjlDJXcYdpRdVdlm60zXjJ+474Yue7SFhkBKUzcfwZgwJrwefebVNf59h9eAawCXmXG5q/S4fn5QpGWy957zQ9ZA0nY8YTNAjIQIQmhbTgbiGPW1BLowjOd/KGxFW1h3DnR7xkHgqQro8lAa/3LvaqiB/0tI3shk9kVVf2cpaoVsRlCXj3NufNqOefFKsAywFhQ82pvGZSgV5dkzuF5TeVEdb05qZCAQ72bSU4e5pcHL5A/4UqdcmJbuJJi0tUnHeTq5VO8hABPQ5CA7BxNccXDGd/ZS8dgff+aV9hWkRI6HwQiu+WGx8klRu2vP4ihydiBN+3peGJolJsah63A9QP2sDxWsZVYc7cWbfWeEZVVk2R0fPSilYezBD3NXEy74OgqG4rgVtjNrb0y7ZxHVkKA3FmiW/czD204fRi8=";

	    // Establish a connection to a remote FTP server
	    var connection = sftp.createConnection({
	        username: 'M3G',
	        passwordGuid: myPwdGuid,
	        url: '192.168.1.2',
	        directory: 'C:/Users/M3G/SFTP_NETSUITE',
	        hostKey: myHostKey,
	        timeout: 20
	    });

	    // Create a file to upload using the N/file module
	    var myFileToUpload = file.create({
	        name: 'originalname.js',
	        fileType: file.Type.PLAINTEXT,
	        contents: 'I am a test file.'
	    });

	    // Upload the file to the remote server
	    
	    log.debug('Trying to list directory "test2"...');
	    try {
	    	connection.upload({
		        //directory: 'C:/Users/M3G/SFTP_NETSUITE',
		        filename: 'newFileNameOnServer.js',
		        file: myFileToUpload,
		        replaceExisting: true
		    });
	    } catch (e) {
	        log.error(e.message);
	    }
	    
	    
	    
	    

	    // Download the file from the remote server
	    /*var downloadedFile = connection.download({
	        directory: 'relative/path/to/file',
	        filename: 'downloadMe.js'
	    });
	     */
    }

    return {
        execute: execute
    };
    
});
