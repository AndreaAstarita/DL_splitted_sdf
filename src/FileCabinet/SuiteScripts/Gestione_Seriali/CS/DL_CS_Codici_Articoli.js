/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/error', 'N/log', 'N/record', 'N/search', 'N/query', 'N/https', 'N/runtime'],
	/**
	 * @param {currentRecord} currentRecord
	 * @param {encode} encode
	 * @param {error} error
	 * @param {log} log
	 * @param {record} record
	 * @param {search} search
	 * @param {runtime} runtime
	 */
	function (currentRecord, error, log, record, search, query, https, runtime) {

		/**
		 * Function to be executed after page is initialized.
		 *
		 * @param {Object} scriptContext
		 * @param {Record} scriptContext.currentRecord - Current form record
		 * @param {string} scriptContext.mode - The mode in which the record is being accessed (create, copy, or edit)
		 *
		 * @since 2015.2
		 */

		function getHtmlElement(context) {
			// PER DEFINIRE LA URL DELLA PAGINA CORRENTE: 
			var paginaCorrente = window.location.href;
			var contentRequest = https.get({
				url: paginaCorrente
			});
			var contentDocument = contentRequest.body;

			log.debug({
				title: 'contentDocument: ',
				details: contentDocument
			});
		}

		function getParameterFromURL(param) {
			var query = window.location.search.substring(1);

			log.debug({
				title: 'window.location: ',
				details: window.location
			});

			log.debug({
				title: 'window.location.search: ',
				details: window.location.search
			});

			var vars = query.split("&");
			for (var i = 0; i < vars.length; i++) {
				var pair = vars[i].split("=");
				if (pair[0] == param) {
					return decodeURIComponent(pair[1]);
				}
			}
			return (false);
		}

		// Parto dal codice progressivo con le prime 4 cifre gi� rimosse
		function CreaProgressivo(lastNum) {
			//Converto il codice:
			number = lastNum - 0; //elimino gli 0
			newNum = number + 1; //aggiungo una unit�
			newString = newNum.toString(); // riconverto in stringa
			// Calcolo gli zeri da aggiungere:
			L_string = newString.length;
			nZeri = 5 - L_string;
			// Aggiungo gli zeri necessari
			for (var i = 0; i < nZeri; i++) {
				newString = '0' + newString;
			}
			return newString;
		}

		function CreaCodice(dataSearch, lastNum) {
			log.debug('dataSearch: ' + dataSearch);
			var cmdArray = dataSearch.split(" - ");
			// Estraggo gli elementi della gerarchia:
			EL1 = cmdArray[0];
			log.debug('EL1: ' + EL1);
			EL2 = cmdArray[1].split(" : ")[1];
			log.debug('EL2: ' + EL2);
			// Richiamo la funzione:
			progressivo = CreaProgressivo(lastNum);
			log.debug('progressivo: ' + progressivo);
			codice = String(EL1 + EL2 + progressivo);
			log.debug('codice: ' + codice);

			return codice;
		}

		// Inventory = itemtype=InvtPart&subtype=&isserialitem=F&islotitem=F
		// Kit/package = itemtype=Kit&subtype=&isserialitem=F&islotitem=F
		// Assembly = itemtype=Assembly&subtype=&isserialitem=F&islotitem=F
		// Non-Inventory = itemtype=NonInvtPart&subtype=Purchase&isserialitem=F&islotitem=F
		//					itemtype=NonInvtPart&subtype=Resale&isserialitem=F&islotitem=F
		// Service =   itemtype=Service&subtype=Purchase&isserialitem=F&islotitem=F
		// Lot Numbered, subtype degli Inventory Item = itemtype=InvtPart&subtype=&isserialitem=F&islotitem=T
		// Lot Numbered, subtype degli Assembly/Bill of materials: itemtype=Assembly&subtype=&isserialitem=F&islotitem=T

		function CreaCodiceDL(dataSearch, lastNum) {
			log.debug('dataSearch: ' + dataSearch);

			// Estraggo il Tipo di REcordType e lo codifico:
			var ItemType = getParameterFromURL('itemtype');
			if (ItemType == 'InvtPart') {
				var prefix = 'I';
			}
			else if (ItemType == 'Kit') {
				var prefix = 'K';
			}
			else if (ItemType == 'Assembly') {
				var prefix = 'A';
			}
			else if (ItemType == 'NonInvtPart') {
				var prefix = 'N';
			}
			else if (ItemType == 'Service') {
				var prefix = 'S';
			}

			var cmdArray = dataSearch.split(" - ");
			// Estraggo gli elementi della gerarchia:
			EL1 = cmdArray[0];
			log.debug('EL1: ' + EL1);
			// Richiamo la funzione:
			progressivo = CreaProgressivo(lastNum);
			log.debug('progressivo: ' + progressivo);

			// COMPOSIZIONE DEL CODICE:
			codice = String(EL1 + prefix + progressivo);
			log.debug('codice: ' + codice);

			return codice;
		}

		// CODICI RECORDTYPE E CAMPI:
		/*
		 * RecordType: inventoryitem
		 * 
		 * DISPLAY NAME/CODE: displayname
		 * ITEM NAME/NUMBER: itemid
		 * HIERARCHY NODE: hierarchynode
		 * 				   hierarchynodeid
		 * parentnode 
		 * hierarchynode
		 * 
		 * SALES DESCRIPTION: salesdescription
		 * DESCRIPTION: description
		 * PURCHASE DESCRIPTION: purchasedescription
		 * */
		// Link tra Inventory Item e Merchandise Hierarchy:
		/*
		 * Inventory Item (hierarchynode) --> Merchandise Hierarchy(Internal ID)
		 * */

		function Estrazione_Ultimo_Progressivo(prefix, type) {
			try {
				var sql_check =
					"SELECT " +
					//" i.id, i.displayname,  MAX(TO_NUMBER(SUBSTR(i.displayname, 4))) as disp, SUBSTR(i.displayname, 1,3) as prefix " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo.
					" MAX(TO_NUMBER(SUBSTR(i.displayname, -5))) as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
					" FROM " +
					"  item as i" +
					" WHERE " +
					"  SUBSTR(i.displayname, 1,3) = '" + prefix + "' " +
					// "  AND i.type = '"+ type +"' "+
					"  order by i.id ";

				var results_check = query.runSuiteQL({
					query: sql_check
				});

				log.debug({
					title: 'Scrittura query ultimo progressivo: ',
					details: sql_check
				});

				log.debug({
					title: 'Risultato query ultimo progressivo: ',
					details: results_check
				});

				var progressivo = '';
				// Per usare una query bisogna usare la funzione iterator()
				results_check.iterator().each(function (row) {
					progressivo = row.value.getValue(0);
					//log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
					return true;
				});
				// --------------------------------------- //
				return progressivo;
			} catch (ex) {
				log.debug('Non esistono progressivi');
				return 0;
			}// Query per verificare il numero di seriali:
		}


		// DEFINISCO LE VARIABILI DA USARE IN TUTTE LE FUNZIONI:
		var mode = '';
		var type = 'inventoryitem';
		var DisplayNameCode = '';
		var itemid = '';
		var s_description = '';

		function pageInit(scriptContext) {
			//var UPCcode = scriptContext.currentRecord.getField({ fieldId: 'upccode'});
			//UPCcode.isDisabled = true;
			var itemid = scriptContext.currentRecord.getField({ fieldId: 'itemid' });
			itemid.isDisabled = true;

			mode = scriptContext.mode;
			//alert('mode: '+mode);
			var hierar = scriptContext.currentRecord.getSublistField('hierarchyversions', //sublist
				'hierarchynode', // field
				0);


			var version = scriptContext.currentRecord.getSublistField({
				sublistId: 'hierarchyversions',
				fieldId: 'isincluded',
				line: 0
			})


			//var p_descr=scriptContext.currentRecord.getField({ fieldId: 'purchasedescription'});

			if (mode == 'create') {
				hierar.isDisabled = false;

				//p_descr.isDisabled = true; // la purchase description deve essere bloccata quando creo l'Item perch� settata uguale alla sales
			}
			else if (mode == 'edit') {

				var user = runtime.getCurrentUser();

				if (user.roleId == 'administrator') {
					var rec = currentRecord.get();
					var field = rec.getField('itemid');

					hierar.isDisabled = false;
					field.isDisabled = false;
				} else {
					hierar.isDisabled = true;
				}

				version.isDisabled = true;
				//p_descr.isDisabled = false;  // in fase di modifica deve essere modificabile
			}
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
			//alert("Sto modificando qualcosa.");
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
			log.debug('sono nel save'); //Access result from here
			//var mode = scriptContext.mode;
			log.debug('sono in modalit�: ' + mode); //Access result from here
			//alert('mode: '+mode);

			var ItemType = getParameterFromURL('itemtype');
			log.debug({
				title: 'ItemType:',
				details: ItemType
			});

			var ItemSubType = getParameterFromURL('subtype');

			log.debug({
				title: 'ItemSubType:',
				details: ItemSubType
			});

			//var copyEmployee = runtime.getCurrentScript();
			//var tipo = copyEmployee.getParameter({name: 'custscript_tipo_item'});


			// Questo deve funzionare solo in Create
			if (mode == 'create' || mode == 'copy') {

				log.debug('sono Create del save');

				/*
				 * NUOVA LOGICA DA IMPLEMENTARE 
				 * unica descrizione per tutti: custitem_dl_display_description
				 * */

				s_description = scriptContext.currentRecord.getValue({ fieldId: 'custitem_dl_display_description' });

				log.debug({
					title: 's_description in create:',
					details: s_description
				});


				// Estraggo i valori dalla sublist 
				// - ATTENTIONE: se non uso il comando "getCurrentSublistValue" ma uso 'currentRecord.getValue' non funziona!!! 
				// Perch� � un campo della sublist e non della testata.
				var version = scriptContext.currentRecord.getCurrentSublistText({
					sublistId: 'hierarchyversions',
					fieldId: 'isincluded'
				})
				log.debug('version: ' + version);
				//alert('version: '+version);
				if (!version) {
					alert('ATTENTION: you must flag INCLUDED IN VERSION in the subtab -Merchandise Hierarchy- .');
					return false;
				}


				// alert('sale description: '+s_description);


				var hierarchynodeV = scriptContext.currentRecord.getCurrentSublistValue({
					sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
					fieldId: 'hierarchynode'
				});
				var hierarchynodeT = scriptContext.currentRecord.getCurrentSublistText({
					sublistId: 'hierarchyversions',
					fieldId: 'hierarchynode'
				});

				if (!hierarchynodeT) {
					alert('ATTENTION: you must select the HIERARCHY NODE in the subtab -Merchandise Hierarchy- .');
					return false;
				}


				var hierarchynodeT_Arr = hierarchynodeT.split(" - ");
				// Estraggo il prefisso dallo hierarchy Node:
				hierarchynodeT_pref = hierarchynodeT_Arr[0];

				log.debug('hierarchynodeT_pref: ' + hierarchynodeT_pref);


				//alert('hierarchynodeV: '+hierarchynodeV+' hierarchynodeT: '+hierarchynodeT);

				// SE L'UTENTE NON DEFINISCE IL CAMPO, scatta l'errore
				if (!hierarchynodeV) {
					//alert('Il campo HIERARCHY NODE nella subtab Merchandise Hierarchy deve essere settato obbligatoriamente.');
					return false;
				}
				else {
					var lastNum = Estrazione_Ultimo_Progressivo(hierarchynodeT_pref, ItemType); // La colonna 2 � quella che mi serve, cio� la codifica numerica
					/*
					for(var k in result.columns){
						log.debug('Indice del campo:'+k+ ' valore: ' + result.getValue(result.columns[k])); //Access result from here
					}
					 */

					// Lancio la funzione: 
					DisplayNameCode = CreaCodiceDL(hierarchynodeT, lastNum);
					log.debug('appena creato il codice');

					scriptContext.currentRecord.setValue({
						fieldId: 'displayname',
						value: DisplayNameCode,
						ignoreFieldChange: true,
						forceSyncSourcing: true
					});

					scriptContext.currentRecord.setValue({
						fieldId: 'upccode',
						value: DisplayNameCode,
						ignoreFieldChange: true,
						forceSyncSourcing: true
					});

					//scriptContext.currentRecord.setValue('displayname', DisplayNameCode);
					log.debug('assegnato il display name');
					//Assegno all'UPC code il valore del DisplayName:
					// scriptContext.currentRecord.setValue('upccode', DisplayNameCode);

					// Setto il flag HierarchyVersion: se non lo setto, il valore del Hierarchy node non viene riportato
					scriptContext.currentRecord.setCurrentSublistValue({
						sublistId: 'hierarchyversions',
						fieldId: 'isincluded',
						value: true // Per settare il flag a True non va bene mettere la 'T' ma devo mettere true
					});
					log.debug('settato il flag isincluded');
					//scriptContext.currentRecord.setValue('salesdescription', 'DESCRIZIONE STANDARD');
					/*
if (ItemType != 'Kit' ||
	ItemType != 'Assembly'
) {
	// Assegno la Purchase Description alla Sales Description:
	scriptContext.currentRecord.setValue({
		fieldId: 'purchasedescription',
		value: s_description,
		ignoreFieldChange: true,
		forceSyncSourcing: true
	});
}*/

					log.debug('settata la descrizione');
					//Recupero il valore del vendor item code
					var venCode = scriptContext.currentRecord.getValue('custitem_notes');
					log.debug('Vendor Item Code: ', venCode)
					// Assegno il valore dell' ITEM NAME/CODE:
					itemid = DisplayNameCode + ' - ' + venCode + ' - ' + s_description;
					//scriptContext.currentRecord.setValue('itemid', itemid);
					scriptContext.currentRecord.setValue({
						fieldId: 'itemid',
						value: itemid,
						ignoreFieldChange: true,
						forceSyncSourcing: true
					});



					log.debug('settato itemname');

					// da inserire sempre, altrimenti non salva
					return true;
				}

			}
			else if (mode == 'edit') {
				// Estraggo il valore della Sales Description:
				//s_description =  scriptContext.currentRecord.getValue({ fieldId: 'salesdescription'});

				//var pageHTML = getHtmlElement(scriptContext);

				DisplayNameCode = scriptContext.currentRecord.getValue({ fieldId: 'displayname' });
				prefix = DisplayNameCode.substr(3, 1);

				if (ItemType == 'InvtPart') {
					var prefix = 'I';
				}
				else if (ItemType == 'Kit') {
					var prefix = 'K';
				}
				else if (ItemType == 'Assembly') {
					var prefix = 'A';
				}
				else if (ItemType == 'NonInvtPart') {
					var prefix = 'N';
				}
				else if (ItemType == 'Service') {
					var prefix = 'S';
				}


				/*
				 * NUOVA LOGICA DA IMPLEMENTARE 
				 * unica descrizione per tutti: custitem_dl_display_description
				 * */

				s_description = scriptContext.currentRecord.getValue({ fieldId: 'custitem_dl_display_description' });

				log.debug('s_description in create:' + s_description);

				// Assegno il valore dell' ITEM NAME/CODE: il progresivo non deve essere ricalcolato ma deve essere soltanto aggiornata la descrizione
				itemid = DisplayNameCode + ' - ' + s_description;
				//scriptContext.currentRecord.setValue('itemid', itemid);

				scriptContext.currentRecord.setValue({
					fieldId: 'itemid',
					value: itemid,
					ignoreFieldChange: true,
					forceSyncSourcing: true
				});
			}
			return true;


		}

		return {
			pageInit: pageInit,
			//fieldChanged: fieldChanged,
			//postSourcing: postSourcing,
			//sublistChanged: sublistChanged,
			//lineInit: lineInit,
			//validateField: validateField,
			//validateLine: validateLine,
			//validateInsert: validateInsert,
			//validateDelete: validateDelete,
			saveRecord: saveRecord
		};

	});