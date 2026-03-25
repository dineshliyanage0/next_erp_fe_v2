import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useRequestData } from "@/components/hooks/useRequestData"
import { CustomTableFilterType } from "@/components/hooks/useTableFilters"
import { ASSETS } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper, invoiceStatusFilterList } from "@/consts/schema.consts"
import { ASSESTS_TAG } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate } from "react-router-dom"

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'A.creation',
        order: 'desc',
    },
}

const AssetsListPage = () => {
    const { sortHandler, badgeHandler, linkHandler, moneyHandler, numberHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { data, isLoading, isValidating }: any = useFrappeGetCall(ASSETS.GET_ASSETS_LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])


    const pageActions: PageHeaderActions = [
        {
            text: "Add Asset",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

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
                        navigate(`/app/asset/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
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
                    text: 'Item name'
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
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "asset_quantity",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: "asset_quantity",
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "total_asset_cost",
            header(ctx) {
                return sortHandler({
                    align: "end",
                    context: ctx,
                    text: 'Cost'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'total_asset_cost'
                })
            }
        },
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
            label: "Item Name",
            fieldName: "item_name",
            filterCondition: ["A.item_name", "like"],
            element: <FormInput placeholder="Item Name" formik={formik} name="item_name" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["A.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
    ]

    return (
        <>
            <PageHeader title="Asset" subtitle="Assets" actions={[]} />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: ASSESTS_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )

}

export default AssetsListPage 