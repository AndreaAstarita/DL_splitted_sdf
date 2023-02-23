/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/log', 'N/query','N/search', 'N/encode', 'N/file', 'N/error', 'N/record', 'N/runtime'],
/**
 * @param {crypto} crypto
 * @param {certificate} certificate
 * @param {file} file
 * @param {https} https
 * @param {clientCertificate} clientCertificate
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {runtime} runtime
 */
function(log, query, search, encode, file, error, record, runtime) {
   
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
    function getInputData() {
    	
    	var id_record = new Array();
    	var i=0;
    	// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_datapagamento, s.custrecord_cfproprietario, s.custrecord_flagoperazione " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_prova_xml as s" +
	        " WHERE " +
	        "  s.custrecord_elaborato = 'F'";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		ID = row.value.getValue(0);
    		data_pagamento = row.value.getValue(1);
    		cf_proprietario = row.value.getValue(2);
    		flag_operazione = row.value.getValue(3);
            log.debug('ID: ' + row.value.getValue(0));
            log.debug('DataPagamento: ' + row.value.getValue(1));
            log.debug('CFProprietario: ' + row.value.getValue(2));
        
		
			var encodedCF = encode.convert({
	            string: cf_proprietario, // fileContent è definito nel file NEXILEITRansmission.js che richiama questa funzione
	            inputEncoding: encode.Encoding.UTF_8,
	            outputEncoding: encode.Encoding.BASE_64
	        });
	        
	        var XML_accreditati = '<?xml version="1.0" encoding="UTF-8"?>'+
			'<precompilata xsi:noNamespaceSchemaLocation="730_precompilata.xsd" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'+
			'	<proprietario>'+
			'		<codiceRegione>020</codiceRegione>'+
			'		<codiceAsl>101</codiceAsl>'+
			'		<codiceSSA>888888</codiceSSA>'+
			'		<cfProprietario>'+encodedCF+'</cfProprietario>'+
			'	</proprietario>'+
			'	<documentoSpesa>'+
			'		<idSpesa>'+
			'			<pIva>03213213210</pIva>'+
			'			<dataEmissione>'+data_pagamento+'</dataEmissione>'+
			'			<numDocumentoFiscale>'+
			'				<dispositivo>1</dispositivo>'+
			'				<numDocumento>14</numDocumento>'+
			'			</numDocumentoFiscale>'+
			'		</idSpesa>'+
			'		<dataPagamento>2015-01-01</dataPagamento>'+
			'		<flagOperazione>'+flag_operazione+'</flagOperazione>'+
			'		<cfCittadino>iKvd9JQntqxPBT2UA/OFfztSNLidocP8Op+NfODzfTdxFWzkcdZrJz5gvCuqv7Dh/r3Cin1ZQMmg/BofIqYCyq2PcC+PJzbvQCocDdl6FrXVXs3W5JhnX7VpWFGCLPYYY2WL+RWKxhfkGqeY8+NCVfQ1lEA15g3W5AabJ15Tthk=</cfCittadino>'+
			'		<pagamentoTracciato>SI</pagamentoTracciato>'+
			'		<tipoDocumento>F</tipoDocumento>'+
			'        <flagOpposizione>0</flagOpposizione>'+
			'		<voceSpesa>'+
			'			<tipoSpesa>SR</tipoSpesa>'+
			'			<importo>2.56</importo>'+
			'			<aliquotaIVA>10.00</aliquotaIVA>'+
			'		</voceSpesa>'+
			'		<voceSpesa>'+
			'			<tipoSpesa>SR</tipoSpesa>'+
			'			<importo>100.50</importo>'+
			'			<aliquotaIVA>10.00</aliquotaIVA>'+
			'		</voceSpesa>'+
			'	</documentoSpesa>'+
			'</precompilata>';
			
			
			var fileObj = file.create({
			    name: ID + '_'+cf_proprietario+'_'+data_pagamento+'.xml',
			    fileType: file.Type.XMLDOC,
			    contents: XML_accreditati
			});
			
			// log.debug('Oggetto xml: ' + fileObj);
			
			log.debug({
				title: 'Oggetto xml:', 
				details: fileObj
			});
			
			log.debug({
				title: 'Oggetto xml.getContent:', 
				details: fileObj.getContents()
			});
			
			// Questa parte la devo assolutamente parametrizzare altrimenti quando la sposterò in PRODUZIONE non funzionerà più
			
			fileObj.folder = 2122;  // La folder -15 è quella dove si trovano di solito tutti gli script
			// Save the file
		    var id_file = fileObj.save();
	
		    // Load the same file to ensure it was saved correctly
		    fileObj = file.load({
		        id: id_file
		    });
			
		    log.debug({
				title: 'Oggetto xml SALVATO:', 
				details: fileObj
			});
			
			
			
		// Non riesco a riportare il file nella maschera. Ma non è fondamentale, quindi chissene	
		
		// Invece metto il flag elaborato quando ho finito di scrivere il file xml
		    var prova_xml_load = record.load({
				type: 'customrecord_prova_xml', 
				id: ID,
				isDynamic: true,
			});
			
		    prova_xml_load.setValue({
			      fieldId: 'custrecord_elaborato',
			      value: true,
			      enableSourcing: true,
			      ignoreMandatoryFields: true
			    });
			
			try {
				var prova_xml_save = prova_xml_load.save();
			    log.debug('Record seriale creato. ', 'Id: ' + prova_xml_save);
			    //alert('Ho popolato i seriali!')
			    //alert_seriali = alert_seriali + arraySerialiBuoni[0] + '\n';
			} catch (e) {
			    log.error(e.name); 
			}
			
			id_record[i]=id_file;
			i++;
			
			
			
			
	    return true; 
	    }); // Fine elementi della query
	// ------------------------------------------------------------------- //
		
		
		return id_record;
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
    }

    /**
     * Executes when the reduce entry point is triggered and applies to each group.
     *
     * @param {ReduceSummary} context - Data collection containing the groups to process through the reduce stage
     * @since 2015.1
     */
    function reduce(context) {

    }


    /**
     * Executes when the summarize entry point is triggered and applies to the result set.
     *
     * @param {Summary} summary - Holds statistics regarding the execution of a map/reduce script
     * @since 2015.1
     */
    function summarize(summary) {

    }

    return {
        getInputData: getInputData,
        map: map/*,
        reduce: reduce,
        summarize: summarize
        */
    };
    
});
