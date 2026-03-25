import { CustomTable } from '@/components/common/custom-table/CustomTable';
import FormDropDown from '@/components/common/form-components/FormDropDown';
import { Panel } from '@/components/common/panel/Panel';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useIsLoading from '@/components/hooks/useIsLoading';
import { useRequestData } from '@/components/hooks/useRequestData';
import { CustomTableFilterType } from '@/components/hooks/useTableFilters';
import { TableCell, TableRow } from '@/components/ui/table';
import { ITEM_MASTER, SHIFT } from '@/consts/methods.consts';
import { ColumnDef } from '@tanstack/react-table';
import { useFormik } from 'formik';
import { useFrappeGetCall } from 'frappe-react-hooks';
import { get } from 'lodash';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SalesSummaryChart from './SalesSummaryChart';
import { SHIFT_TAG } from '@/consts/tag.consts';
import { useSwrKey } from '@/components/hooks/useSwrKey';
import ShiftRelatedPaymentsDataTable from './ShiftRelatedPaymentsDataTable';

const ShiftDashboard = ({ id }: any) => {
    return (
        <>
            <ShiftSalesReport id={id} />

            <Panel topPadding title="Shift Sales Details">
                <ShiftSalesDetailsReport id={id} />
            </Panel>
            <Panel topPadding title="Shift Related Payments">
                <ShiftRelatedPaymentsDataTable id={id} />
            </Panel>
        </>
    );
};

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    }
}

const ShiftSalesReport = ({ id }: any) => {

    const navigate = useNavigate()
    const { sortHandler, moneyHandler, cellHandler, linkHandler } = useCustomTable()
    const swrKey = useSwrKey(SHIFT_TAG.REPORT_GET_SHIFT_SALES_BY_GROUPS, id)


    const { data: response, isLoading, isValidating } = useFrappeGetCall(
        SHIFT.REPORT_GET_SHIFT_SALES_BY_GROUPS,
        { id },
        swrKey,
        { revalidateIfStale: true }
    )

    const fuelSales = get(response, 'message.fuel_sales', [])
    const otherSales = get(response, 'message.other_sales', [])
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            }
        },
        {
            accessorKey: "unit_price",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'unit_price'
                })
            }
        },
        {
            accessorKey: "line_total_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Quantity',
                    align: "end"
                })
            },
            cell(ctx) {
                return cellHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'line_total_qty'
                })
            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Line Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'line_total'
                })
            }
        }
    ]

    return (
        <>
            <Panel title="Shift Sales Summary - Fuel">
                <div className='grid grid-cols-12 gap-3'>
                    <div className='col-span-8'>
                        <CustomTable
                            containerClassName='overflow-y-auto min-h-[390px]'
                            searchable={false}
                            showColumnFilters={false}
                            pagination={false}
                            summaryRow={<SummaryLine tableData={fuelSales} isEditable={false} />}
                            isLoading={loading} columns={columns} data={fuelSales} />
                    </div>
                    <SalesSummaryChart data={fuelSales} title={"Fuel Sales Summary Chart"} />
                </div >
            </Panel>

            <div className='mt-3'>
                <Panel title="Shift Sales Summary - Other Items">
                    <div className='grid grid-cols-12 gap-3'>
                        <div className='col-span-8'>
                            <CustomTable
                                containerClassName='overflow-y-auto min-h-[390px]'
                                searchable={false}
                                showColumnFilters={false}
                                pagination={false}
                                summaryRow={<SummaryLine tableData={otherSales} isEditable={false} />}
                                isLoading={loading} columns={columns} data={otherSales} />
                        </div>
                        <SalesSummaryChart data={otherSales} title={"Other Items Sales Summary Chart"} />
                    </div >
                </Panel>
            </div>
        </>
    )
}

const ShiftSalesDetailsReport = ({ id }: any) => {

    const { payload, setRequestData } = useRequestData();
    const { sortHandler, moneyHandler, cellHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(SHIFT.REPORT_GET_SHIFT_SALES_DETAILS,
        { id, filters: payload.args },
        payload.swrKey)
    const data = get(response, 'message', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const formik = useFormik({
        initialValues: {
            item_group: null,
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Item Group",
            fieldName: "item_group",
            filterCondition: ["T1.item_group", "="],
            element: <FormDropDown method={ITEM_MASTER.GET_ITEM_GROUP_LIST} placeholder="Item Group" name="item_group" formik={formik} />
        },
    ]

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code',
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            }
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group',
                })
            }
        },
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/invoice/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "unit_price",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'unit_price'
                })
            }
        },
        {
            accessorKey: "line_total_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Quantity',
                    align: "end"
                })
            },
            cell(ctx) {
                return cellHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'line_total_qty'
                })
            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Line Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'line_total'
                })
            }
        }
    ]

    return (
        <>
            <CustomTable
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    minFilterCount: 3,
                    swrKeyPrefix: useSwrKey(SHIFT_TAG.SHIFT_SALES_DETAILS_REPORT, id) || "",
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

export default ShiftDashboard;

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "line_total": 0, "line_total_qty": 0 })
    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let roundedTotal = 0;
        let line_total_qty = 0

        tableData.forEach((item: any) => {
            if (typeof item.line_total === "string" && item.line_total.includes(",")) {
                item.line_total = item.line_total.replace(/,/g, "");
            }

            roundedTotal += parseFloat(item.line_total)
            line_total_qty += item.line_total_qty
        });

        const amount = parseFloat(`${roundedTotal}`)
        const outstandingTotal = parseFloat(`${line_total_qty}`)

        const formattedTotal = moneyFormatter(amount)

        setLineSummary({
            "line_total": formattedTotal,
            "line_total_qty": outstandingTotal
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={4} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"434323"}>
                <p className={`font-bold text-green-700 text-right`}>{get(lineSummary, 'line_total', 0)}</p>
            </TableCell>
        </TableRow>
    )
}