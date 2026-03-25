import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { STOCK_REPORTS_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useNavigate, useParams } from "react-router-dom";

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const ItemStockLedger = ({ id }: any) => {

    const navigate = useNavigate()
    const { sortHandler, cellHandler, moneyHandler, linkHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data: response, isLoading, isValidating } = useFrappeGetCall(ITEM_MASTER.GET_ITEM_STOCK_LEDGER,
        { id, filters: payload.args }, payload.swrKey)
    const data = get(response, 'message.result', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date'
                })
            },
            cell(ctx) {
                const rawDate = ctx.row.original?.date;
                const formattedDate = rawDate
                    ? moment(rawDate).format('YYYY-MM-DD HH:mm')
                    : '—';

                return <div>{formattedDate}</div>;
            }
        },
        {
            accessorKey: "in_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'In Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="text-green-600 text-end">{ctx.row.getValue("in_qty")}</div>
            }
        },
        {
            accessorKey: "out_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Out Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="text-red-600 text-end">{ctx.row.getValue("out_qty")}</div>
            }
        },
        {
            accessorKey: "qty_after_transaction",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance Qty',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "qty_after_transaction",
                    align: "end",
                })
            }
        },
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse',
                    align: 'center'
                })
            },
            cell(ctx) {
                const warehouse = ctx.row.original?.warehouse;

                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/warehouse/${warehouse}`)
                    },
                    align: 'center'
                })
            }
        },
        {
            accessorKey: "in_out_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'in_out_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Type',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "voucher_type",
                    align: "end",
                })
            }
        },
        {
            accessorKey: "voucher_no",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher',
                    align: 'end'
                })
            },
            cell(ctx) {
                const voucher = ctx.row.original?.voucher_no;
                const voucherType = ctx.row.original?.voucher_type;

                let linkPath = '';

                if (voucher && voucherType) {
                    linkPath =
                        voucherType === 'Sales Invoice'
                            ? `/app/invoice/${voucher}`
                            : `/app/purchase-receipt/${voucher}`;
                }

                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        if (linkPath) {
                            navigate(linkPath);
                        }
                    },
                    align: 'end'
                })
            }
        },

    ]

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Warehouse",
            fieldName: "warehouse",
            filterCondition: ["warehouse", "="],
            element: <FormDropDown placeholder="Warehouse" formik={formik} name="warehouse"
                method={ITEM_MASTER.GET_WAREHOUSE_LIST_FOR_STOCK_LEDGER} swrConfig={{ revalidateIfStale: true }} />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["from_date", ">="],
            element: <FormInput placeholder="From Date" type="date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["to_date", "<="],
            element: <FormInput placeholder="To Date" type="date" formik={formik} name="to_date" />
        },
    ]

    return (
        <>
            <CustomTable
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    minFilterCount: 1,
                    swrKeyPrefix: useSwrKey(STOCK_REPORTS_TAGS.ITEM_MASTER_STOCK_LEDGER, id) || "",
                    setRequestData,
                    automaticFilterTriggers: false
                }}
                isLoading={loading}
                columns={columns}
                data={data}
            />
        </>
    )
};

export default ItemStockLedger;
