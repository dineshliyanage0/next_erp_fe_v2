import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { EXCESS_PAYMENT } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { EXCESS_PAYMENT_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    fields: ["name", "custom_type", "model", "make", "custom_ownership", "last_odometer"],
    orderBy: {
        field: 'EP.creation',
        order: 'desc',
    },
}

const ExcessPaymentListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler, moneyHandler, badgeHandler } = useCustomTable()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EXCESS_PAYMENT.LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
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
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${ctx.row.original["pumper"]}`)
                    }
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema

                })
            }
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'amount',
                    align: 'end'
                })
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
            label: "Pumper",
            fieldName: "pumper",
            filterCondition: ["EP.pumper", "like"],
            element: <FormSearchableDropdown method={EXCESS_PAYMENT.PUMPER_DD}
                methodBody={{}}
                swrKey="expense-list-filter-pumper-dd"
                swrConfig={{ revalidateIfStale: true }}
                placeholder="Pumper"
                formik={formik}
                name="pumper" />
        },
        {
            label: "Status",
            fieldName: "docstatus",
            filterCondition: ["EP.docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Status" formik={formik}
                name="docstatus" />
        }
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: EXCESS_PAYMENT_TAGS.LIST,
                    setRequestData
                }}
                isLoading={loading} columns={columns} data={data || []} />
        </>
    )
}

export default ExcessPaymentListDataTable