import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { CellContext, ColumnDef } from "@tanstack/react-table";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus } from "lucide-react";
import { PRICE_LIST } from "@/consts/methods.consts.ts";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import _ from "lodash";

type Ref = {
    countries: Array<any>
};

const PriceListCountryLines = forwardRef<Ref, any>(({ }, ref) => {
    const { actionHandler, sortHandler } = useCustomTable()

    const [data, setData] = useState<Array<any>>([])

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            country: Yup.string().required("Country is required"),
        }),
        onSubmit: (values) => {
            setData([...data, values])
        }
    });

    useEffect(() => {
        const values = {
            country: "Sri Lanka"
        }
        formik.setValues(values)
    }, []);

    useImperativeHandle(ref, () => ({
        countries: data
    }))

    const TableActionMarkup = (ctx: CellContext<any, any>) => {

        return actionHandler([
            {
                text: "Delete",
                className: "text-red-500",
                onClick: () => {
                    const list = structuredClone(data)
                    _.remove(list, (item: any) => item.country === ctx.row.getValue("country"))
                    setData(list)
                }
            }
        ])
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "country",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Country'
                })
            },
        },
        {
            accessorKey: "_",
            header:"Actions",
            cell: TableActionMarkup
        },
    ]

    return (
        <>
            <Panel title="Country">
                <div className="flex">
                    <FormDropDown label="Country" formik={formik} method={PRICE_LIST.GET_COUNTRY_LIST} name="country" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="felx gap-2 pl-2" variant="outline" onClick={() => {
                        formik.submitForm();
                    }}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable searchable={false} pagination={false} showColumnFilters={false} columns={columns}
                    data={data} />
            </Panel>
        </>
    )
})

export default PriceListCountryLines