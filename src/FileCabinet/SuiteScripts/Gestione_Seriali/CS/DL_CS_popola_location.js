/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/log', 'N/record', 'N/runtime', 'N/search'],
    /**
     * @param{currentRecord} currentRecord
     * @param{log} log
     * @param{record} record
     * @param{runtime} runtime
     * @param{search} search
     */
    function (currentRecord, log, record, runtime, search) {

        var currentRecordId, searchId, searchType;

        function _toConsumableArray(arr) {
            if (Array.isArray(arr)) { 
                for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) 
                    arr2[i] = arr[i]; return arr2; 
                } 
                else { 
                    return Array.from(arr); 
                }
        }
        
        function updateLocation(salesObjRecord, locationsFiltered, indexMaxQty, index){
            try {
                var sublistLineSelected =  salesObjRecord.selectLine({
                    sublistId: 'item',
                    line: index
                });

                sublistLineSelected.setCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'location',
                    value: locationsFiltered[indexMaxQty].inventoryLocation,
                    ignoreFieldChange: true
                });

                sublistLineSelected.commitLine({
                    sublistId: "item"
                });


            } catch (error) {

                log.debug({
                    title: "error",
                    details: error
                });
            }
                
            sublistLocationValue =  salesObjRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'location',
                line: index
            });

            log.debug({
                title: "sublistLocation Value after set",
                details: sublistLocationValue
            })
                                        
            salesObjRecord.save();
        }

        function assignLocation() {
            debugger;
            log.audit({
                title: "I'm assignLocation function",
                details: currentRecordId
            })

            var salesObjRecord = record.load({
                type: record.Type.SALES_ORDER,
                id: currentRecordId,
                isDynamic: true
            });

            var internalIds = [];

            var numLines = salesObjRecord.getLineCount({
                sublistId: 'item'
            });

            if (numLines > 0) {
                for (var i = 0; i < numLines; i++) {
                    internalIds[i] = salesObjRecord.getSublistValue({
                        sublistId: 'item',
                        fieldId: 'item',
                        line: i
                    });
                }
            }

            log.debug({
                title: "Saved Search Type",
                details: searchType
            })

            log.debug({
                title: "Saved Search Id",
                details: searchId
            })

            var savedSearch = search.load({
                id: searchId,
                type: searchType
            });

            var locations = [];

            log.debug({
                title: "Saved Search Result",
                details: savedSearch.run().toJSON()
            })

            savedSearch.run().each(function (result) {

                var location = new Object()

                location.available = result.getValue({
                    name: 'locationquantityavailable'
                });

                location.inventoryLocation = result.getValue({
                    name: 'inventorylocation'
                });

                location.inventoryLocationName = result.getText({
                    name: 'inventorylocation'
                });

                location.internalId = result.id
                locations.push(location)

                return true;
            });

            log.debug({
                title: "Location List",
                details: locations
            })

            var locationsFiltered = [];

            log.debug({
                title: "internalIds length",
                details: internalIds.length
            })

            internalIds.forEach(function (internalId, index) {

                locationsFiltered = locations.filter(function (location) {
                    return location.internalId == internalId;
                });

                log.debug({
                    title: "internalIds length",
                    details: locationsFiltered.length
                })

                if (locationsFiltered.length > 0) {
                    var locationquantityavailable = [];

                    locationsFiltered.forEach(function (res, index) {
                        locationquantityavailable[index] = parseInt(res.available);
                    });

                    log.debug({
                        title: "Location Quantity Available",
                        details: locationquantityavailable
                    });

                    var maxQty = Math.max.apply(Math, _toConsumableArray(locationquantityavailable));

                    log.debug({
                        title: "Max Quantity",
                        details: maxQty
                    });

                    var indexMaxQty = locationquantityavailable.indexOf(maxQty)
                    log.debug({
                        title: "Index Max Qty",
                        details: indexMaxQty
                    });

                    log.debug({
                        title: "Inventory Location Name: ",
                        details: locationsFiltered[indexMaxQty].inventoryLocationName
                    });


                    log.debug({
                        title: "Available Quantity: ",
                        details: locationsFiltered[indexMaxQty].available
                    });

                    var sublistLocationValue =  salesObjRecord.getSublistValue({
                        sublistId: 'item',
                        fieldId: 'location',
                        line: index
                    });

                    log.debug({
                        title: "sublistLocation Value before set",
                        details: sublistLocationValue
                    });

                    debugger;

                    if(sublistLocationValue === ""){
                        updateLocation(salesObjRecord, locationsFiltered, indexMaxQty, index);
                    }
                    else{
                        if(confirm("impossibile aggiornare la location perché già popolata, forzare l'aggiornamento automatico?")){
                            updateLocation(salesObjRecord, locationsFiltered, indexMaxQty, index);
                        }
                    }
                }
            });

            window.location.reload();
        }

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
            currentRecordId = scriptContext.currentRecord.id

            log.debug({
                title: "I'm init function, after assignment",
                details: scriptContext.currentRecord.id
            });

            var scriptObj = runtime.getCurrentScript();

            searchType = scriptObj.getParameter({
                name: 'custscript_dl_search_type'
            });

            searchId = scriptObj.getParameter({
                name: 'custscript_dl_search_id'
            });

            log.debug({
                title: "I'm init function, searchId: ",
                details: searchId
            });

            log.debug({
                title: "I'm init function, searchType: ",
                details: searchType
            });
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

        return {
            pageInit: pageInit,
            assignLocation: assignLocation
            /*fieldChanged: fieldChanged,
            postSourcing: postSourcing,
            sublistChanged: sublistChanged,
            lineInit: lineInit,
            validateField: validateField,
            validateLine: validateLine,
            validateInsert: validateInsert,
            validateDelete: validateDelete,
            saveRecord: saveRecord*/
        };

    });
