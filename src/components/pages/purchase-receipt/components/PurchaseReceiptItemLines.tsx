import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus } from "lucide-react";
import { UOM } from "@/consts/schema.consts";

const PurchaseInvoiceLines = () => {
    const formik = useFormik({
        initialValues: {
            uom: "Nos"
        },
        validationSchema: Yup.object({}),
        onSubmit: (values) => {
            console.log(values);
        }
    });

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item",
            header: "Item Code"
        },
        {
            accessorKey: "description",
            header: "Item Name"
        },

        {
            accessorKey: "qty",
            header: "Quantity"
        },
        {
            accessorKey: "uom",
            header: "UOM"
        },
        {
            accessorKey: "unit_price",
            header: "Unit Price"
        },
        {
            accessorKey: "line_total",
            header: "Line Total"
        }
    ]

    return (
        <>
            <Panel title="Items">
                <div className="grid grid-cols-4 gap-3">
                    <FormDropDown label="Item" formik={formik} options={[]} name="item_code" isRequired />
                    <FormInput label="Quantity" formik={formik} name="qty" isRequired />
                    <FormDropDown options={UOM} label="UOM" formik={formik} name="uom" />
                    <FormInput label="Unit Price" formik={formik} name="unit_price" isRequired />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button className="felx gap-2 pl-2" variant="outline" onClick={() => formik.submitForm()}>
                        <Plus /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport searchable={false} pagination={false} showColumnFilters={false} columns={columns}
                    data={[]} />
            </Panel>
        </>
    )
}

export default PurchaseInvoiceLines