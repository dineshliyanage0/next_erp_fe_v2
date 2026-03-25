import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import { DIP_READING_TAGS } from "@/consts/tag.consts.ts";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useFrappeDeleteDoc, useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { DIP_READING } from "@/consts/methods.consts.ts";
import DipReadingLineChart from "@/components/pages/dip-reading/components/DipReadingLineChart.tsx";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import useDisclosure from "@/components/hooks/useDisclosure";
import UpdateDipReadingDialog from "./UpdateDipReadingDialog";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import DipReadingChangelogDialog from "./DipReadingChangelogDialog";
import useDisclosureState from "@/components/hooks/useDisclosureState";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const DipReadingList = ({ warehouseId }: { warehouseId: string }) => {

    const [selectedRecord, setSelectedRecord] = useState<any>(null)
    const { sortHandler, cellHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData()
    const { showConfirmationDialog } = useConfirmationDialog()

    const disclosure = useDisclosure()
    const changelogDisclosure = useDisclosureState()

    const { data, isLoading } = useFrappeGetCall(DIP_READING.LIST, { id: warehouseId, filters: payload.args }, payload.swrKey)
    const { deleteDoc, loading } = useFrappeDeleteDoc({ invalidateKeys: [DIP_READING_TAGS.LIST] })

    const tableData: Array<any> = _.get(data, "message", [])

    const deleteEntry = (docName: string) => {
        showConfirmationDialog(
            {
                title: "Delete Dip Reading?",
                description: "Are you sure you want to delete this Dip reading?",
                onConfirm: () => {
                    toast.promise(deleteDoc("Dip Record", docName), {
                        loading: "Saving...",
                        error: (error: Error) => {
                            const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                            return htmlSanitizer(err_msg?.message || "An error occurred");
                        },
                        success(_res: any) {
                            formik.resetForm();
                            return "Dip reading record deleted successfully!";
                        }
                    });
                },
            }
        )
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse',
                })
            },
            // cell(ctx) {
            //     return linkHandler({
            //         context: ctx,
            //         onClick: () => {
            //             navigate(`/app/invoice/${ctx.getValue()}`)
            //         }
            //     })
            // }
        },
        {
            accessorKey: "creation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date',
                    align: "start"
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "creation",
                    align: "start"
                })
            }
        },
        {
            accessorKey: "dip_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Dip Reading'
                })
            }
        },
        {
            accessorKey: "book_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Book Reading'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "book_reading"
                })
            }
        },
        {
            accessorKey: "difference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Difference',
                    align: 'end'
                })
            },
            cell(ctx) {
                const dip = ctx.row.original?.dip_reading ?? 0;
                const book = ctx.row.original?.book_reading ?? 0;
                const diff = dip - book;

                return (
                    <div className={`text-right font-medium`}>
                        {diff.toFixed(2)}
                    </div>
                )
            }
        },
        {
            accessorKey: "_",
            header: (_ctx) => {
                return (
                    <div className="flex justify-end">
                        Settings
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="flex justify-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <MoreVertical className="h-4 cursor-pointer" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className='mr-10'>
                                <DropdownMenuItem
                                    onClick={() => {
                                        setSelectedRecord(ctx.row.original);
                                        disclosure.onOpen();
                                    }}
                                    className="z-96 cursor-pointer">
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => changelogDisclosure.onOpen(
                                        { id: ctx.row.original.name }
                                    )}
                                    className="z-96 cursor-pointer">
                                    Changelog
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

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
            fieldName: "creation",
            filterCondition: ["TDP.creation", "like"],
            element: <FormDatePicker placeHolder="Date" formik={formik} name="creation" />
        }
    ]

    return (
        <>
            <UpdateDipReadingDialog
                disclosure={disclosure}
                data={selectedRecord}
            />

            <DipReadingChangelogDialog
                disclosure={changelogDisclosure}
            />

            {tableData.length > 0 && (
                <div className="mb-3">
                    <Panel title="Dip Reading Overview" classNames="w-full h-[20vw]">
                        <DipReadingLineChart data={tableData} />
                    </Panel>
                </div>
            )}

            <Panel>
                <CustomTable
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: useSwrKey(DIP_READING_TAGS.LIST, warehouseId) || "",
                        setRequestData
                    }} isLoading={isLoading || loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default DipReadingList