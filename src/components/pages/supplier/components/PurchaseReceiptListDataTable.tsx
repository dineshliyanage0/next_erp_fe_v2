import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormInput from "@/components/common/form-components/FormInput";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { SUPPLIER } from "@/consts/methods.consts";
import { docStatusColorSchemaV2} from "@/consts/schema.consts.ts";
import { SUPPLIER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'PR.creation',
        order: 'DESC',
    },
}

const PurchaseReceiptListDataTable = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { sortHandler, linkHandler, badgeHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(SUPPLIER.GET_PURCHASE_RECEIPTS,
        {
            "supplier_name": id,
            filters: payload.args
        }, payload.swrKey, { revalidateIfStale: true });

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/purchase-receipt/${ctx.row.getValue("name")}`)
                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'grand_total',
                    align: 'end'
                })
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["PR.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["PR.posting_date", ">="],
            element: <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["PR.posting_date", "<="],
            element: <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
        },     
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-350px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: useSwrKey(SUPPLIER_TAGS.PURCHASE_RECEIPT_LIST) as any,
                    setRequestData,
                    minFilterCount:2,
                    automaticFilterTriggers: true
                }}
                isLoading={loading}
                columns={columns}
                data={tableData}
                pagination={true}
            />
        </>
    )
}

export default PurchaseReceiptListDataTable