import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDatePicker from "@/components/common/form-components/FormDatePicker"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useDisclosure from "@/components/hooks/useDisclosure"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useRequestData } from "@/components/hooks/useRequestData"
import { CustomTableFilterType } from "@/components/hooks/useTableFilters"
import { ATTENDANCE } from "@/consts/methods.consts"
import { ATTENDANCE_TAG, BANK_ENTRIES_TAGS } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate } from "react-router-dom"
import CreateAttendanceSheetModal from "./view-attendance-page/Components/CreateAttendanceSheetModal"
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts"
import FormDropDown from "@/components/common/form-components/FormDropDown"

const initialArgs = {
    limit: 15,
    fields: [],
    orderBy: {
        field: 'A.date',
        order: 'desc',
    },
}

const AttendanceList = () => {
    const disclosure = useDisclosure()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler, badgeHandler, numberHandler } = useCustomTable()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(ATTENDANCE.GET_ATTENDANCE_LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "date",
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
                        navigate(get(ctx, 'row.original.name'))
                    }
                })
            }
        },
        {
            accessorKey: "full_day_leaves",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Full Day Leaves',
                    align:'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'full_day_leaves',
                    align:'end'
                })

            }
        },
        {
            accessorKey: "half_day_leaves",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Half Day Leaves',
                    align:'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'half_day_leaves',
                    align:'end'
                })

            }
        },
        {
            accessorKey: "full_day_present",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Full Day Present',
                    align:'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'full_day_present',
                    align:'end'
                })

            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status',
                    align: 'end'
                })
            },
            cell(ctx) {

                return (
                    <div className=" flex justify-end items-end">
                        {
                            badgeHandler({
                                context: ctx,
                                colorSchema: docStatusColorSchema,
                                mapper: docStatusMapper
                            })
                        }
                    </div>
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
            label: "Date",
            fieldName: "date",
            filterCondition: ["A.date", "="],
            element: <FormDatePicker
                placeHolder="Date"
                formik={formik}
                name="date" />
        },
        {
            label: "docstatus",
            fieldName: "docstatus",
            filterCondition: ["A.docstatus", "="],
            element: <FormDropDown
                options={docStatusFilterList}
                placeholder="Document Status"
                formik={formik}
                name="docstatus" />
        },
    ]

    const pageActions: PageHeaderActions = [
        {
            text: "New Attendance Sheet",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateAttendanceSheetModal disclosure={disclosure} />
            <PageHeader actions={pageActions} title="Attendance Sheet List" subtitle="HR" />
            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: ATTENDANCE_TAG.LIST,
                        setRequestData
                    }}
                    isLoading={loading} columns={columns} data={data || []} />
            </Panel>
        </>
    )
}

export default AttendanceList