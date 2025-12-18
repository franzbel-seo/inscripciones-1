/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 75.58407370845673, "KoPercent": 24.415926291543272};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.2822200285181529, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0755182625863771, 500, 1500, "Obtener periodo academico [SELECT 1]"], "isController": false}, {"data": [0.05478775913129319, 500, 1500, "Obtener departamento/programa  [SELECT 2]"], "isController": false}, {"data": [0.031095755182625865, 500, 1500, "Obtener programa de profesionalizacion [SELECT 3]"], "isController": false}, {"data": [0.010365251727541954, 500, 1500, "Obtener malla [MALLA]"], "isController": false}, {"data": [0.0, 500, 1500, "Obtener perfil"], "isController": false}, {"data": [0.15004935834155972, 500, 1500, "Obtener última carrera"], "isController": false}, {"data": [0.24876604146100692, 500, 1500, "Obtener encabezado inscripciones"], "isController": false}, {"data": [0.9950641658440277, 500, 1500, "Obtener parametros desde token"], "isController": false}, {"data": [0.9743336623889437, 500, 1500, "Iniciar sesión [POST]"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 9117, 2226, 24.415926291543272, 1685.9706043654683, 1, 4706, 2040.0, 3492.4000000000015, 3888.0, 4335.459999999999, 363.7633164425647, 1500.1881196883853, 157.17286968090414], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Obtener periodo academico [SELECT 1]", 1013, 483, 47.680157946692994, 2446.7719644619942, 165, 4446, 2402.0, 3838.8, 4038.499999999999, 4389.3, 59.371703200093776, 57.96272189294924, 28.0881628399367], "isController": false}, {"data": ["Obtener departamento/programa  [SELECT 2]", 1013, 39, 3.8499506416584404, 2704.086870681145, 257, 4504, 2805.0, 3809.4, 3956.6, 4391.660000000001, 51.33012414492019, 39.53962265644794, 25.420810108943503], "isController": false}, {"data": ["Obtener programa de profesionalizacion [SELECT 3]", 1013, 34, 3.3563672260612045, 2471.9713721618973, 277, 4429, 2467.0, 3057.6, 3179.0, 4295.62, 45.62652013332132, 36.76387016090892, 20.228681537699305], "isController": false}, {"data": ["Obtener malla [MALLA]", 1013, 604, 59.6248766041461, 2616.156959526165, 883, 4706, 2558.0, 3346.0, 3678.6, 4562.960000000001, 43.8452216066482, 282.6667849046702, 23.931318372900797], "isController": false}, {"data": ["Obtener perfil", 1013, 1013, 100.0, 8.042448173741366, 1, 254, 4.0, 11.0, 20.299999999999955, 126.86000000000001, 45.941043083900226, 75.32715950963718, 18.617444373582767], "isController": false}, {"data": ["Obtener última carrera", 1013, 34, 3.3563672260612045, 2415.4086870681112, 58, 4478, 2655.0, 3885.8, 4122.2, 4401.86, 70.54317548746518, 69.1296080692897, 29.207379439415043], "isController": false}, {"data": ["Obtener encabezado inscripciones", 1013, 12, 1.1846001974333662, 2256.206317867722, 33, 4477, 2016.0, 3997.6, 4139.2, 4404.32, 84.26218599234736, 1029.5138437603975, 34.55838774746299], "isController": false}, {"data": ["Obtener parametros desde token", 1013, 5, 0.49358341559723595, 87.70977295162892, 4, 397, 47.0, 232.60000000000002, 306.0, 360.0, 118.05150914811793, 1478.7721419414988, 42.03759577846405], "isController": false}, {"data": ["Iniciar sesión [POST]", 1013, 2, 0.19743336623889438, 167.38104639684124, 55, 1204, 110.0, 350.4000000000001, 476.89999999999986, 870.3400000000003, 108.11099252934899, 81.44625050026681, 37.37024329642476], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["401/NotAuthorized", 77, 3.459119496855346, 0.8445760666886037], "isController": false}, {"data": ["500/Internal Server Error", 639, 28.70619946091644, 7.00888450148075], "isController": false}, {"data": ["401/Unauthorized", 2, 0.08984725965858041, 0.021937040693210487], "isController": false}, {"data": ["404/Not Found", 1508, 67.74483378256963, 16.540528682680705], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 9117, 2226, "404/Not Found", 1508, "500/Internal Server Error", 639, "401/NotAuthorized", 77, "401/Unauthorized", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["Obtener periodo academico [SELECT 1]", 1013, 483, "404/Not Found", 469, "401/NotAuthorized", 12, "500/Internal Server Error", 2, "", "", "", ""], "isController": false}, {"data": ["Obtener departamento/programa  [SELECT 2]", 1013, 39, "404/Not Found", 25, "401/NotAuthorized", 12, "500/Internal Server Error", 2, "", "", "", ""], "isController": false}, {"data": ["Obtener programa de profesionalizacion [SELECT 3]", 1013, 34, "500/Internal Server Error", 22, "401/NotAuthorized", 12, "", "", "", "", "", ""], "isController": false}, {"data": ["Obtener malla [MALLA]", 1013, 604, "500/Internal Server Error", 589, "401/NotAuthorized", 14, "404/Not Found", 1, "", "", "", ""], "isController": false}, {"data": ["Obtener perfil", 1013, 1013, "404/Not Found", 1013, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Obtener última carrera", 1013, 34, "500/Internal Server Error", 22, "401/NotAuthorized", 12, "", "", "", "", "", ""], "isController": false}, {"data": ["Obtener encabezado inscripciones", 1013, 12, "401/NotAuthorized", 10, "500/Internal Server Error", 2, "", "", "", "", "", ""], "isController": false}, {"data": ["Obtener parametros desde token", 1013, 5, "401/NotAuthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Iniciar sesión [POST]", 1013, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
