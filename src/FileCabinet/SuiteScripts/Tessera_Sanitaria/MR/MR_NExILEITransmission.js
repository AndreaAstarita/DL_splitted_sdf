/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['../[NExIL] Electronic Invoicing 2.0 Configuration/NExILELEINVConfig2_0','./NExILDigitheraConnector','N/log', 'N/search', 'N/encode', 'N/file', 'N/error', 'N/record', 'N/email', 'N/runtime'],

    function(nexilConfModule, digitheraConnetorFactory, logModule, searchModule, encodeModule, fileModule, errorModule, recordModule, emailModule, runtimeModule) {
       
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

            var scriptConfigurationSubsidiary = runtimeModule.getCurrentScript().getParameter({ name: 'custscript_nexil_fe_trans_subsidiary' }),
                configuration = nexilConfModule.getConfiguration({systemName: 'NEXIL', subsidiary: scriptConfigurationSubsidiary}),
                // Saved Search che restituisce una fattura elettronica in formato xml
                eiTransmissionSavedSearch = configuration.getAdditionalData('eiTransmissionSavedSearch'),
                mySearch = searchModule.load({ id: eiTransmissionSavedSearch}),
                newFilterExpression = mySearch.filterExpression || [];
        
            var taxNumber  = null;
            try {
                 taxNumber = configuration.getAdditionalData('eiTransmissionVatKey');
            } catch (E) {}               
            var configValues = {};
            if (taxNumber && taxNumber !='') {
                configValues['eiTransmissionVatKey'] = taxNumber;
            }
            //add filter for the current subsidiary
            newFilterExpression.push('and');
            newFilterExpression.push(['custrecord_nexil_fe_tr_subsidiary','is', scriptConfigurationSubsidiary]);

            //update filter expression
            mySearch.filterExpression = newFilterExpression;

            var result = mySearch.run().getRange({ start: 0, end: 1000 }),
                mappingResult = mapInputDataByLabel(mySearch, result, configValues);
           // logModule.debug({ title: 'Test EI Transmission - Input Data - End', details: JSON.stringify(result)});
            return mappingResult;
        }


        function mapInputDataByLabel(searchDefinition, inputData, configValues ){
        	// QUesto passaggio non l'ho capito!!!
            var columns = searchDefinition.columns.reduce(function(agg, col){agg[col.label] = col; return agg;}, {}),
                results = [];

            inputData.forEach(function(data){
                var singleResult = {
                    recordType: data.recordType,
                    id: data.id,
                    values: {},
                    configValues:configValues
                };
                for(var colLabel in columns){
                    singleResult.values[colLabel] = {
                        value: data.getValue(columns[colLabel]),
                        text: data.getText(columns[colLabel])
                    };
                }
                results.push(singleResult);
            });

            return results;
        }
    
        /**
         * Executes when the map entry point is triggered and applies to each key/value pair.
         *
         * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
         * @since 2015.1
         */
        function map(context) {
            logModule.debug({ title: 'MAP', details: 'Start'});
            
            logModule.debug({ title: 'context.value', details: context.value});
    
            var transmissionRecord = JSON.parse(context.value);
            var transmissionId = transmissionRecord.id;

            recordModule.submitFields({
                type: 'customrecord_nexil_fe_transmission',
                id: transmissionId,
                values: {
                    custrecord_nexil_fe_tr_status: 'R'
                }
            }); 
            // COSTRUZIONE DEL FILE DA INVIARE: importante!
            // Questa è la costruzione del file xml a partire dal template
            try {
            	// Assegno più variabili insieme con l'uso delle virgole
                var data = transmissionRecord.values, // Valori passati dal GetInputData, coiè i record della saved search
                transmissionFile = data.file.value, // Il campo FILE della saved search che contiene l'XML
                fileObj = fileModule.load({ id: transmissionFile }),
                stringInputFileObj = fileObj.getContents(),
                vatNumber = data.tax_code.value,
                customerData = [data.transaction.value,transmissionId].join('#');
                try {
                    var configValues = transmissionRecord.configValues;
                    if (configValues && configValues.eiTransmissionVatKey) {
                        vatNumber = configValues.eiTransmissionVatKey;
                    }
                } catch (e){
                    
                }
                logModule.debug({ title: 'context.value', details: context.value});
                
                
// -------------------------------------- CREO L'INSTANZA DELLA CONNESSIONE AL SERVIZIO ESTERNO: ------------------------------- //
                var digitheraConnetor = digitheraConnetorFactory.getInstance(data.subsidiary.value);

                var connectorParameters = {
                    vatNumber: vatNumber,
                    fileName: fileObj.name,
                    fileContent: stringInputFileObj,
                    customerData: customerData
                };
    
                logModule.debug({
                    title: 'CONNECTOR PARAMETERS',
                    details: connectorParameters
                });
    
                var callResponse =  digitheraConnetor.doUploadARTrasaction(connectorParameters);  
                logModule.debug({ title: 'CallResponse Upload transacton FINAL RESPONSE TEST', details: callResponse });
                var response = {
                    status: callResponse.code,
                    body: callResponse.body
                };
                var body = JSON.parse(callResponse.body);
                if (callResponse.code != '200') { // DOVE LO PRENDE QUESTO .code?
                    throw errorModule.create({
                        name: 'NExIL_EI_TRASMISSION_ERROR',
                        message: 'Impossible to send EI of transmissionId:' + transmissionId,
                        notifyOff: false
                    });
                } else if ( body.resultCode == 'FAILURE') {
                    var mesg="";
                    if (body.resultData) {
                        if (!body.resultData.validXML) {
                            mesg = "Invalid XML file"
                        } else {
                            if (body.resultData.xmlErrors) {
                                body.resultData.xmlErrors.forEach(function (e){
                                    if (e.message) {
                                    mesg += e.message+"\n";
                                    }
                                }) 
                            }
                            if (body.resultData.sdiValidationErrors) {
                                body.resultData.sdiValidationErrors.forEach(function (e){
                                    if (e.message) {
                                    mesg += e.code + "-" +e.message+"\n";
                                    }
                                }) 
                            }
                        }
                    }  else 
                    if (body.resultDescription) {
                        mesg = body.resultDescription;
                    } else {
                        mesg = response;
                    }
                    updateTransmission(transmissionId,
                         {
                            custrecord_nexil_fe_tr_status: 'E',
                            custrecord_nexil_fe_tr_memo: mesg,
                            custrecord_nexil_fe_tr_txstatus: 2,
    
                        }
                    );
                    
                } else {
                    invoiceFileName = body['resultData'].invoiceFileName;
                    logModule.debug({ title: 'BODY FINAL RESPONSE TEST', details: body });
                    logModule.debug({ title: 'invoiceFileName Upload transacton FINAL RESPONSE TEST', details: invoiceFileName });
                    updateTransmission(transmissionId,
                         {
                            custrecord_nexil_fe_tr_status: 'S',
                            custrecord_nexil_fe_tr_uploadreference: invoiceFileName,
                            custrecord_nexil_fe_tr_txstatus:1,
                            custrecord_nexil_fe_tr_memo:''
                        }
                    ); 

                   
                }
            } catch (exc) {
                logModule.error({
                    title: 'Error sending EI Transmission',
                    details: exc
                });
                var newStatus = 'E';
                try {
                    // Se timeout ripriova
                    if (exc.name == 'SSS_REQUEST_TIME_EXCEEDED') {
                        newStatus =  'P';
                    }
                } catch (E){}
                try {
                    // Se digithera sembra giÃ¹
                    if (exc.message.startsWith('Unexpected token < in JSON')) {
                        newStatus =  'P';
                    }
                } catch (E){}
                updateTransmission( transmissionId,
                    {
                        custrecord_nexil_fe_tr_status: newStatus,
                        custrecord_nexil_fe_tr_memo: response + " " + exc,
                        custrecord_nexil_fe_tr_txstatus: 2
                    }
                );
                throw errorModule.create({
                    name: 'NExIL_EI_TRASMISSION_ERROR',
                    message: 'Impossible to send EI of transmissionId:' + transmissionId,
                    notifyOff: false
                });
            } 
            
        }

        function updateTransmission(transmissionId, objVal) {

            if (objVal.custrecord_nexil_fe_tr_memo) {
                var str = objVal.custrecord_nexil_fe_tr_memo;
                if (str.length>3000) {
                    str = str.substr(0,3000)+'..';
                    objVal.custrecord_nexil_fe_tr_memo = str;
                    log.error('Messaggio troncato', str);
                }
            }

            recordModule.submitFields({
                type: 'customrecord_nexil_fe_transmission',
                id: transmissionId,
                values:objVal});

            try {    
                var objTraUpdate={};
                if (objVal['custrecord_nexil_fe_tr_txstatus']) {
                    objTraUpdate['custbody_nexil_fe_transmission_status'] = objVal['custrecord_nexil_fe_tr_txstatus'];
                }

                if (objVal['custrecord_nexil_fe_tr_memo']) {
                    objTraUpdate['custbody_nexil_fe_tr_memo'] = objVal['custrecord_nexil_fe_tr_memo'];
                    if (objTraUpdate['custbody_nexil_fe_tr_memo'].length>4000) {
                        objTraUpdate['custbody_nexil_fe_tr_memo'] = 
                        objTraUpdate['custbody_nexil_fe_tr_memo'].substring(0,3999);
                    }
                }

                if (Object.keys(objTraUpdate).length>0) {
                    var transactionId = searchModule.lookupFields({
                        type: 'customrecord_nexil_fe_transmission',
                        id: transmissionId,
                        columns: ['custrecord_nexil_fe_tr_transaction']
                    });

                    var txType = searchModule.lookupFields({
                        type: 'transaction',
                        id: transactionId.custrecord_nexil_fe_tr_transaction[0].value,
                        columns: ['recordtype']
                    });
                    logModule.debug({ title: 'recordtype', details: txType.recordtype });

                    
                    recordModule.submitFields({
                        type: txType.recordtype,
                        id: transactionId.custrecord_nexil_fe_tr_transaction[0].value,
                        values: objTraUpdate
                    });
                }
            } catch (ex) {
                logModule.debug({ title: 'updateTransmission', details: ex });   
            }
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
            //digitheraConnetor.logout();
            var scriptConfigurationSubsidiary = runtimeModule.getCurrentScript().getParameter({ name: 'custscript_nexil_fe_trans_subsidiary' }),
                configuration = nexilConfModule.getConfiguration({systemName: 'NEXIL', subsidiary: scriptConfigurationSubsidiary});
                errorNotificationEmailRecipients = configuration.getAdditionalData('errorNotificationEmailRecipients').split(';'),
                errorNotificationEmailSender = configuration.getAdditionalData('errorNotificationEmailSender');
            configuration.setWaiting();


            var errorCount = 0;
            summary.mapSummary.errors.iterator().each(function(key,error,executionNumber) {
                logModule.error({
                    title: ['key', key, 'exNo', executionNumber].join(' '),
                    details: error
                });
                errorCount++;
                return true;
            });

            logModule.debug({ title: 'ERROR COUNT', details: errorCount });
            logModule.debug({ title: 'CONCURRENCY COUNT', details: summary.mapSummary.concurrency });

            if (errorCount > 0) {
                emailModule.send({
                    author: errorNotificationEmailSender,
                    recipients: errorNotificationEmailRecipients,
                    subject: 'E-Invoice Transmission',
                    body:  'Deliveries failed: ' + errorCount + '\n' +
                           'Review the [NExIL] EI Transmission in status: E'
                });
            }
        }


        return {
            getInputData: getInputData,
            map: map,
          
            summarize: summarize
        };
        
    });
    