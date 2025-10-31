import { FilterBar$ClearEvent, FilterBar$SearchEvent } from "sap/ui/comp/filterbar/FilterBar";
import BaseController from "./BaseController";
import Control from "sap/ui/core/Control";
import Input from "sap/m/Input";
import ComboBox from "sap/m/ComboBox";
import Filter from "sap/ui/model/Filter";
import Table from "sap/m/Table";
import FilterOperator from "sap/ui/model/FilterOperator";

import Event from "sap/ui/base/Event";
import Model from "sap/ui/model/Model";
import JSONModel from "sap/ui/model/json/JSONModel";
import ColumnListItem from "sap/m/ColumnListItem";
import { coloring } from "sap/chart/library";
import MessageToast from "sap/m/MessageToast";
import * as XLSX from "xlsx";
import Binding from "sap/ui/model/Binding";

/**
 * @namespace com.logaligroup.employees.controller
 */
export default class Main extends BaseController {

    /*eslint-disable @typescript-eslint/no-empty-function*/
    public onInit(): void {
       
        const oTable = this.byId("table") as Table;
        oTable.attachUpdateFinished(this.onUpdateFinished, this);
       
    }
    
    public onExportExcel(): void{
        const rows: any[] = [];
        const oTable = this.byId("table") as Table;
        if (!oTable){
            MessageToast.show("table not found");
            return;
        }
        const selection = oTable.getSelectedItems();
        selection.forEach(val => {
            let data = val.getBindingContext()?.getObject();
             rows.push(data);

        });
        
        //CRear hoja excel
        const worksheet = XLSX.utils.json_to_sheet(rows);
        const workbook: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");
        XLSX.writeFile(workbook, "Employees_Data.xlsx", { compression: true});

    }

    private onUpdateFinished(oEvent: Event): void{
        const oTable = oEvent.getSource() as Table;
        const iTotal = (oEvent.getParameter("total") as number) ?? 0;
        let sTitle = oTable.getHeaderText();
       
        if (iTotal !== undefined && iTotal > 0) {
            sTitle += "[";
            sTitle += `${iTotal}`;
            sTitle += "]";
        } else {
            sTitle += "";
        }
        oTable.setHeaderText(sTitle);
        
    }

    public onFilterSearchPress (event: FilterBar$SearchEvent): void {
        const array = event.getParameter("selectionSet") as Control[];
        const input = array[0] as Input; //getValue()
        const combobox = array[1] as ComboBox; //getSelectKey()
        const sEmployee = input.getValue();
        const sCountry = combobox.getSelectedKey();
        let filters = [];
        //if (sEmployee) {
        //    filters.push(new Filter("EmployeeID", "EQ", sEmployee));
        //};
        if (sEmployee) {
            filters.push(
                new Filter({
                    filters: [
                        new Filter("EmployeeID", "EQ", sEmployee),
                        new Filter({
                            filters:[
                                new Filter("FirstName", "Contains", sEmployee),
                                new Filter("LastName", "Contains", sEmployee)
                            ],
                            and: false
                        })
                    ],
                    and: false
                })      
            );        
        }
        if (sCountry)  {
             filters.push(new Filter("Country", "EQ", sCountry));
        };

        const table = this.byId("table") as Table;
        const binding = table.getBinding("items") as Binding;
        //binding.filter(filters);
    }

    public onClearPress(event: FilterBar$ClearEvent) : void{
        const array = event.getParameter("selectionSet") as Control[];
        const input = array[0] as Input;
        const combobox = array[1] as ComboBox; 
        input.setValue("");
        combobox.setSelectedKey("");   
        this.onFilterSearchPress(event);
    }
}