import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { PUMPER_OUTSTANDING } from "@/consts/methods.consts.ts";
import { yesNoColorSchema } from "@/consts/schema.consts";
import { PUMP_OUTSTANDING_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { TableCell, TableRow } from '@/components/ui/table';
import { useEffect, useState } from "react";

const initialArgs = {
    limit: 1000,
    orderBy: {
        field: 'P.name',
        order: 'desc',
    },
}

const PumpListDataTable = () => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        PUMPER_OUTSTANDING.LIST, { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData: Array<any> = get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "full_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${get(ctx.row.original, 'name')}`)
                    }
                })
            }
        },
        {
            accessorKey: "nic",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'NIC'
                })
            },
        },
        {
            accessorKey: "date_joined",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Joined Date'
                })
            },
        },
        {
            accessorKey: "settled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Settled'
                })
            },
            cell(ctx) {
                return badgeHandler(
                    {
                        context: ctx,
                        accessorKey: 'outstanding',
                        colorSchema: yesNoColorSchema
                    }
                )
            }
        },
        {
            accessorKey: "outstanding",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Outstanding Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler(
                    {
                        context: ctx,
                        accessorKey: 'outstanding',
                        align: 'end'
                    }
                )
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Name",
            fieldName: "name",
            filterCondition: ["P.full_name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        },
        {
            label: "NIC",
            fieldName: "nic",
            filterCondition: ["P.nic", "like"],
            element: <FormInput placeholder="NIC" formik={formik} name="nic" />
        }
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                pagination={false}
                summaryRow={<SummaryLine tableData={tableData} isEditable={false} />}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: PUMP_OUTSTANDING_TAG.PUMP_OUTSTANDING_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

export default PumpListDataTable

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "line_total": 0 })

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let totalOutstanding = 0;

        tableData.forEach((item: any) => {
            let value = item.outstanding;

            if (typeof value === "string") {
                value = value.replace(/,/g, "");
            }

            const parsed = parseFloat(value) || 0;
            totalOutstanding += parsed;
        });

        setLineSummary({
            line_total: moneyFormatter(totalOutstanding)
        });

    }, [JSON.stringify(tableData)]);

    return (
        <TableRow>
            <TableCell colSpan={4}>
                <p className="font-bold">Total</p>
            </TableCell>
            <TableCell>
                <p className="font-bold text-green-700 text-right">
                    {get(lineSummary, 'line_total', 'LKR 0.00')}
                </p>
            </TableCell>
        </TableRow>
    );
};
