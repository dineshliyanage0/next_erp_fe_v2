import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { SALARY_COMPONENT } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper, enableDisableOptions } from "@/consts/schema.consts";
import { SALARY_COMPONENT_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";


const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    },
    asDict: true,
}

const SalaryComponentListPage = () => {
    const navigate = useNavigate();
    const { linkHandler, moneyHandler, sortHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        SALARY_COMPONENT.GET_LIST, { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = isLoading || isValidating
    const tableData = get(data, "message", [])

    const pageActions: PageHeaderActions = [
        {
            text: "Add Salary Component",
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
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "disabled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: { 1: "Disabled", 0: "Enabled" },
                    colorSchema: { 1: "red", 0: "green" }
                })
            },
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description',
                })
            },
        },
        {
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type',
                })
            },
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
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["disabled", "="],
            element: <FormDropDown options={enableDisableOptions} placeholder="Status" formik={formik}
                name="status" />
        },
        {
            label: "Type",
            fieldName: "type",
            filterCondition: ["type", "="],
            element: <FormDropDown options={typeOptions} placeholder="Type" formik={formik} name="type" />
        }
    ]

    return (
        <>
            <PageHeader title="Salary Component" subtitle="Salary Payout" actions={pageActions} />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: SALARY_COMPONENT_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default SalaryComponentListPage

const typeOptions = [
    {
        "label": "Earning",
        "value": "Earning"
    },
    {
        "label": "Deduction",
        "value": "Deduction"
    }
]