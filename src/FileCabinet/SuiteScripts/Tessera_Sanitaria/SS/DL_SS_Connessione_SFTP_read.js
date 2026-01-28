/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/sftp', 'N/file', 'N/search','N/log','N/runtime'],

function(sftp, file, search, log, runtime) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
    function execute(scriptContext) {
    	try {

            // Get Parameters:
            var scriptObj = runtime.getCurrentScript();
            log.debug('GUID parameter: ' + scriptObj.getParameter({name: 'custscript_guid'}));
    	    var GUID = scriptObj.getParameter({name: 'custscript_guid'});
            log.debug({
                title: 'HOSTKEY parameter: ',
                details: scriptObj.getParameter({name: 'custscript_hostkey'})
            });
    	    var HOSTKEY = scriptObj.getParameter({name: 'custscript_hostkey'});
            log.debug('USER parameter: ' + scriptObj.getParameter({name: 'custscript_user'}));
    	    var USER = scriptObj.getParameter({name: 'custscript_user'});
            log.debug('URL parameter: ' + scriptObj.getParameter({name: 'custscript_url'}));
    	    var URL = scriptObj.getParameter({name: 'custscript_url'});
            log.debug('PORT parameter: ' + scriptObj.getParameter({name: 'custscript_port'}));
    	    var PORT = scriptObj.getParameter({name: 'custscript_port'});
            log.debug('FILENAME parameter: ' + scriptObj.getParameter({name: 'custscript_filename'}));
    	    var FILENAME = scriptObj.getParameter({name: 'custscript_filename'});
            log.debug('DIRECTORY parameter: ' + scriptObj.getParameter({name: 'custscript_directory'}));
    	    var DIRECTORY = scriptObj.getParameter({name: 'custscript_directory'});
            log.debug('FOLDER parameter: ' + scriptObj.getParameter({name: 'custscript_folder'}));
    	    var FOLDER = scriptObj.getParameter({name: 'custscript_folder'});
            log.debug('UPLOAD/DOWNLOAD parameter: ' + scriptObj.getParameter({name: 'custscript_upload_download'}));
    	    var UPLOAD_DOWNLOAD = scriptObj.getParameter({name: 'custscript_upload_download'});
    	
            // var myPwdGuid = GUID;
            // var myHostKey = HOSTKEY;

            var connection = sftp.createConnection({
                username: USER,
                passwordGuid: GUID,
                url: URL,
                port: PORT,
                // directory: 'pub/example',
                hostKey: HOSTKEY
            });
            
            if(UPLOAD_DOWNLOAD === 'D'){
                var file_da_SFTP = connection.download({
                    directory: DIRECTORY,
                    filename: FILENAME
                });
                
                log.debug({
                    title: 'connection: ', 
                    details: connection
                });
                
                log.debug({
                    title: 'file_da_SFTP: ', 
                    details: file_da_SFTP
                });
                
                file_da_SFTP.folder = FOLDER;    // Corrisponde alla cartella "Attachment to Receive"
                var fileId = file_da_SFTP.save()
                log.debug('File ID...',fileId)
    
            }else if(UPLOAD_DOWNLOAD === 'U'){
                // Upload files:
                /*
                    var uploadFile = file.load({
                        id: '57332'
                    });
                    
                    connection.upload({
                        directory: 'Andrea',
                        filename: 'prova2.txt',
                        file: uploadFile,
                        replaceExisting: true
                    });
                */
            }
            
    	}catch (e) {
            log.debug('Connessione non riuscita');
            log.error(e.message);
        }
    }

    return {
        execute: execute
    };
    
});
