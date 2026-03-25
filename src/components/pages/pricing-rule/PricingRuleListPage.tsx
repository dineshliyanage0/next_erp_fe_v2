import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { PRICING_RULE_TAGS } from "@/consts/tag.consts";
import { stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetDocList } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    fields: ["name", "title", "apply_on", "valid_from", "valid_upto", "selling", "buying", "warehouse", "disable"],
    limit: 1000000,
    orderBy: {
        field: 'name',
        order: 'desc',
    },
}

const PricingRuleListPage = () => {
    const { payload, setRequestData } = useRequestData();
    const { sortHandler, badgeHandler, linkHandler, cellHandler } = useCustomTable()

    const { data = [], isValidating, isLoading } = useFrappeGetDocList("Pricing Rule",
        payload.args, payload.swrKey)

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const navigate = useNavigate();

    const headerActions: PageHeaderActions = [
        {
            text: "Add Pricing Rule",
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
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(id)
                    }
                })
            }
        },
        {
            accessorKey: "title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Title',
                })
            },
            cell: (ctx) => {
                return cellHandler({
                    align: "start",
                    context: ctx,
                    accessorKey: "title"
                })
            }
        },
        {
            accessorKey: "selling",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Selling',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchema
                })
            }
        },
        {
            accessorKey: "buying",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Buying',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchema
                })
            }
        },
        {
            accessorKey: "disable",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Active',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchema
                })
            }
        },
        {
            accessorKey: "apply_on",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
                    text: 'Apply On',
                })
            },
            cell: (ctx) => {
                return cellHandler({
                    align: "start",
                    context: ctx,
                    accessorKey: "apply_on"
                })
            }
        },
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
                    text: 'Warehouse',
                })
            },
            cell: (ctx) => {
                const value = stringIsEmpty(ctx.getValue() as string)
                return <div>
                    {value}
                </div>
            }
        },
        {
            accessorKey: "valid_from",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
                    text: 'Valid From',
                })
            },
            cell: (ctx) => {
                return cellHandler({
                    align: "start",
                    context: ctx,
                    accessorKey: "valid_from"
                })
            }
        },
        {
            accessorKey: "valid_upto",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Valid To',
                })
            },
            cell: (ctx) => {
                const value = stringIsEmpty(ctx.getValue() as string)
                return <div className="flex justify-end">
                    {value}
                </div>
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
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        }
    ]

    return (
        <>
            <PageHeader title="Pricing Rule" subtitle="Accounting" actions={headerActions} />
            <Panel>
                <>
                    <CustomTable
                        virtualized
                        pagination={false}
                        filterConfig={{
                            initialArgs,
                            filterFormik: formik,
                            filters: tableFilters,
                            swrKeyPrefix: PRICING_RULE_TAGS.LIST,
                            setRequestData
                        }} isLoading={loading} columns={columns} data={data} />
                </>
            </Panel>
        </>
    )
}

export default PricingRuleListPage

const Mapper = {
    0: "Yes",
    1: "No"
}

const ColorSchema = {
    0: "green",
    1: "red"
}