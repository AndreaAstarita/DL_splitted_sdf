/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/sftp', 'N/file','N/log'],

function(sftp, file, log) {
   
    /**
     * Definition of the Scheduled script trigger point.
     *
     * @param {Object} scriptContext
     * @param {string} scriptContext.type - The context in which the script is executed. It is one of the values from the scriptContext.InvocationType enum.
     * @Since 2015.2
     */
    function execute(scriptContext) {
    	// Establish a connection
    	const myHostKey = "AAAAB3NzaC1yc2EAAAADAQABAAABgQC+fhg/akaATKOk67Rb3hiOYhlEZdUgdsZn8vbdkpRFqUDBomN2g4DE3Mbpu78YmIS0E0CNJ7oylOqHQHnIUxRrNtcCbjlDJXcYdpRdVdlm60zXjJ+474Yue7SFhkBKUzcfwZgwJrwefebVNf59h9eAawCXmXG5q/S4fn5QpGWy957zQ9ZA0nY8YTNAjIQIQmhbTgbiGPW1BLowjOd/KGxFW1h3DnR7xkHgqQro8lAa/3LvaqiB/0tI3shk9kVVf2cpaoVsRlCXj3NufNqOefFKsAywFhQ82pvGZSgV5dkzuF5TeVEdb05qZCAQ72bSU4e5pcHL5A/4UqdcmJbuJJi0tUnHeTq5VO8hABPQ5CA7BxNccXDGd/ZS8dgff+aV9hWkRI6HwQiu+WGx8klRu2vP4ihydiBN+3peGJolJsah63A9QP2sDxWsZVYc7cWbfWeEZVVk2R0fPSilYezBD3NXEy74OgqG4rgVtjNrb0y7ZxHVkKA3FmiW/czD204fRi8=";

        log.debug('Establishing SFTP connection...');
        var connection = sftp.createConnection({
            username: 'M3G',
            keyId: 'custkeysftp_nft_demo_key',
            url: 'M3G@192.168.1.2',
            port: 22,
            directory: 'inbound',
            hostKey: myHostKey
        });
        log.debug('Connection established!');

        // List the directory and log the number of elements there
        var list = connection.list({
            path: 'yyy/test'
        });
        log.debug('Items in directory "test" at the beginning: ' + list.length);

        // Generate the test file
        log.debug('Generating test file...');
        var myFileToUpload = file.create({
            name: 'asdf.txt',
            fileType: file.Type.PLAINTEXT,
            contents: 'I am a test file.'
        });
        log.debug('Test file generated, uploading to "test" directory...');

        // Upload the test file
        connection.upload({
            directory: 'yyy/test',
            filename: 'af.txt',
            file: myFileToUpload,
            replaceExisting: true
        });
        log.debug('Upload complete!');

     // List the directory to confirm there is one more file than before
        list = connection.list({
            path: 'yyy/test'
        });
        log.debug('Items in directory "test" after the upload: ' + list.length);

        // Create a new directory
        log.debug('Creating directory "test2"...');
        try {
            connection.makeDirectory({
                path: 'yyy/test2'
            });
            log.debug('Directory created.');
        } catch (e) {
            log.debug('Directory not created.');
            log.error(e.message);
        }
    }

    return {
        execute: execute
    };
 
});
