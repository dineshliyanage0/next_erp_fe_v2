import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosure from "@/components/hooks/useDisclosure";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { trueFalseTypoMapper, yesNoColorSchemaV2 } from "@/consts/schema.consts";
import { UOM_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import CreateUOMModal from "./components/CreateUOMModal";
import { UOM } from "@/consts/methods.consts";
import { get } from "lodash";

const initialArgs = {
    limit: 15,
    fields: ['name', 'enabled', 'uom_name', 'must_be_whole_number'],
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const ListUomPage = () => {
    const navigate = useNavigate();

    const { payload, setRequestData } = useRequestData();
    const { linkHandler, sortHandler, badgeHandler } = useCustomTable()
    const disclosure = useDisclosure()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        UOM.LIST,
        { filters: payload.args },
        payload.swrKey)

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', []) || []


    const pageActions: PageHeaderActions = [
        {
            text: "Add Uom",
            onClick: () => {
                disclosure.onOpen()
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
                    text: 'Name',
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
            accessorKey: "must_be_whole_number",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Must Be Whole Number',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchemaV2,
                    mapper: trueFalseTypoMapper
                })
            }
        },
        {
            accessorKey: "enabled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Enabled',
                    align: 'end'
                })
            },
            cell(ctx) {
                const cell = badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchemaV2,
                    mapper: trueFalseTypoMapper
                })

                return (
                    <div className=" float-end">
                        {cell}
                    </div>
                )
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
            label: "Name",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        }
    ]


    return (
        <>
            <PageHeader title="UOM" subtitle="stock" actions={pageActions} />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: UOM_TAGS.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={data || []} />
            </Panel>
            <CreateUOMModal disclosure={disclosure} />
        </>
    )
}

export default ListUomPage