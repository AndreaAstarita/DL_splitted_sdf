/**
 * @NApiVersion 2.x
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/email', 'N/file', 'N/log', 'N/query', 'N/record', 'N/runtime', 'N/search', 'N/task/accounting/recognition','N/error','N/task'],
/**
 * @param {email} email
 * @param {file} file
 * @param {log} log
 * @param {query} query
 * @param {record} record
 * @param {runtime} runtime
 * @param {search} search
 * @param {recognition} recognition
 */
function(email, file, log, query, record, runtime, search, recognition, error, task) {
 
   
	// Differenza tra array:
	function arr_diff(a1, a2) {

	    var a = [], diff = [];

	    for (var i = 0; i < a1.length; i++) {
	        a[a1[i]] = true;
	    }

	    for (var i = 0; i < a2.length; i++) {
	        if (a[a2[i]]) {
	            delete a[a2[i]];
	        } else {
	            a[a2[i]] = true;
	        }
	    }

	    for (var k in a) {
	        diff.push(k);
	    }

	    return diff;
	}
	function verificaSeriali(seriale, ordine, linea){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id" +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s" +
	        " WHERE " +
	        "  s.custrecord_seriale_provette = '"+ seriale.trim()+"' AND "+
	        "  s.custrecord_num_so = '"+ordine.trim()+"' AND "+
	        "  s.custrecord_rif_line_id = '"+linea.trim()+ "'";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug('ho creato la query');
		var serialiID ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
    		serialiID = row.value.getValue(0);
            log.debug('Seriale Presente: ' + row.value.getValue(0));
            //return true;
	    });
		// --------------------------------------- //
		return serialiID;
	}
	
	function estraz_Staging(){
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_stag_log, s.custrecord_stag_ins_seriali, s.custrecord_stag_num_ord, s.custrecord_stag_linea_ordine " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_staging_seriali_so as s "+
	        " WHERE s.id in(2,3,4,5) ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		// log.debug('ho creato la query dello staging');
		var q_res = new Array();
		var stagID = new Array();
		var log = new Array();
		var seriali = new Array();
		var SO = new Array();
		var linea = new Array();
		
		
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			stagID.push(row.value.getValue(0));
			log.push(row.value.getValue(1));
			seriali.push(row.value.getValue(2));
			SO.push(row.value.getValue(3));
			linea.push(row.value.getValue(4));
			
	    });
		q_res.push(stagID);
		q_res.push(log);
		q_res.push(seriali);
		q_res.push(SO);
		q_res.push(linea);
		
		// --------------------------------------- //
		return q_res;
	}
	
	function estraz_Linee(so, linea, seriale){
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " s.id, s.custrecord_seriale_provette, s.custrecord_num_so, s.custrecord_rif_line_id " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	        " FROM " +
	        "  customrecord_dl_seriali_provette as s "+
	        " WHERE " +
	        "  s.custrecord_seriale_provette = '"+seriale.trim()+"' AND "+
	        "  s.custrecord_num_so = '"+so+"' AND s.custrecord_rif_line_id = '"+linea+"' ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug('ho creato la query di estrazione linee');
		var s_id='';
		
		
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			s_id=row.value.getValue(0);
	    });
		
		// --------------------------------------- //
		return s_id;
	}
	
	function estraz_ST(x){
		// Query per verificare il numero di seriali:
		var sql_check =
	    "SELECT " +
	    	" s.id, s.custrecord_stag_log, s.custrecord_stag_ins_seriali, " +
	    	" s.custrecord_stag_num_ord, s.custrecord_stag_linea_ordine " +  // ATTENZIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo.
	    " FROM " +
	    	"  customrecord_dl_staging_seriali_so as s "+
	    " WHERE 	" +
	    	"s.id > "+x+" ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		
		log.debug('ho creato la query di staging');
		
		var s_id='';
		
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			s_id=row.value.getValue(0);
			log.debug('s_id: '+s_id);
	    });
		
		// --------------------------------------- //
		return s_id;
	}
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
    	
    	var x=1;
    	var id = estraz_ST(x);
    	//verificaSeriali(seriale, ordine, linea);
    	
    	var stag_res = estraz_Staging();
    	
    	log.debug({
			title: 'stag_res: ', 
			details: stag_res
		});
    	
    	// Per ogni record di staging effettuo il controllo:
    	for (i=0; i<stag_res[0].length; i++){
    		// estraggo tutti i seriali doppi dal log:
    		if(stag_res[1][i]){
    			var ser_log = stag_res[1][i].split('\n');
        		log.debug({
        			title: 'ser_log: ', 
        			details: ser_log
        		});
        		// Rimuovo l'intestazione:
        		
        		var ser_log_no_header = ser_log.splice(1);
        		
        		log.debug({
        			title: 'ser_log_no_header: ', 
        			details: ser_log_no_header
        		});
        		
        		log.debug({
        			title: 'ser_log_no_header.length: ', 
        			details: ser_log_no_header.length
        		});
    		} // IF ESISTENZA LOG
    		else {
    			var ser_log_no_header='';
    		}
    		
    		
    		
    		//estraggo tutti i seriali buoni:
    		var ser_buoni = stag_res[2][i].split('\r\n');
    		log.debug({
    			title: 'ser_buoni: ', 
    			details: ser_buoni
    		});
    		
    		log.debug({
    			title: 'ser_buoni.length: ', 
    			details: ser_buoni.length
    		});
    		
    		
    		//Ottengo solo i seriali effettivamente inseriti:
    		var seriali_linee = arr_diff(ser_log_no_header, ser_buoni);
    		log.debug({
    			title: 'seriali_linee: ', 
    			details: seriali_linee
    		});
    		// ORA DEVO CREARE LA QUERY DI VERIFICA SULLE LINEE:
    		for(j=0; j<seriali_linee.length; j++){
    			var id_linea = estraz_Linee(stag_res[3][i], stag_res[4][i], seriali_linee[j]);
        		if(!id_linea){
        			log.debug({
            			title: 'ATTENZIONE:\n il seriale '+seriali_linee[j]+'\n SO: '+stag_res[3][i]+'\n Linea: '+stag_res[4][i]+'\n non sono presenti nella tabella dei seriali.', 
            		});
        		}
    		} // FINE LINEE
    		
    	} // if LINEE DI STAGING
    }

    /**
     * Executes when the map entry point is triggered and applies to each key/value pair.
     *
     * @param {MapSummary} context - Data collection containing the key/value pairs to process through the map stage
     * @since 2015.1
     */
    function map(context) {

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
        map: map,
        /*reduce: reduce,
        summarize: summarize*/
    };
    
});
