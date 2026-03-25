
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { dateFormatter } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetDocList } from "frappe-react-hooks";
import { useState } from "react";
import { PRINT_TEMPLATE_TAGS } from "@/consts/tag.consts";
import { get } from "lodash";
import { useLocalStorage } from "@uidotdev/usehooks";
import useDisclosure from "@/components/hooks/useDisclosure";
import { PrintTemplateUploadDialog } from "./components/PrintTemplateUploadDialog";
import MultiPrintTemplateCreateDialog from "./components/MultiPrintTemplateCreateDialog";

interface IProps {
    onOpen: Function
    setId: Function
}

const initialArgs = {
    fields: ["name", "title", "modified", "owner", "template"],
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'DESC',
    },
}

const PrintTemplateListPage = () => {
    const disclosure = useDisclosure()
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [id, setId] = useState<string | null>(null);
    const [storeValue] = useLocalStorage('organization_details', '')
    const baseUrl = get(storeValue, 'url', '')
    const addMultiTemplatedisclosure = useDisclosure()


    const { payload, setRequestData } = useRequestData();
    const { sortHandler } = useCustomTable()

    const { data = [], isLoading ,isValidating } = useFrappeGetDocList("Docx Template", payload.args, payload.swrKey)

    const downloadHandler = (url: string, name: string) => {

        const link = document.createElement('a');
        link.href = baseUrl + url
        link.setAttribute('download', `${name}.docx`)
        document.body.appendChild(link);
        link.click();
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Title',
                })
            }
        },
        {
            accessorKey: "modified",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Last Update',
                })
            },
            cell(ctx) {
                return dateFormatter(ctx.row.getValue("modified"))
            }
        },

        {
            accessorKey: "_",
            header() {
                return (<div className="flex justify-end ">Actions</div>)
            },
            cell(ctx) {
                const isDisable: boolean = ctx.row.original?.template === null || ctx.row.original?.template === "";

                return (
                    <div className="flex justify-end gap-2 ">
                        <div
                            className={'text-xs text-orange-500 hover:text-orange-700 transition-all cursor-pointer border rounded-md px-1 py-0.5 border-orange-500 hover:bg-orange-100'}
                            onClick={() => downloadHandler(ctx.row.original?.template, ctx.row.original?.title)}>Download</div>
                            <div
                            className={'text-xs text-orange-500 hover:text-orange-700 transition-all cursor-pointer border rounded-md px-1 py-0.5 border-orange-500 hover:bg-orange-100'}
                            onClick={() => {
                                setId(ctx.row.original?.name)
                                // setIsOpen(true)
                                disclosure.onOpen()
                            }}>Upload</div>
                    </div>
                )
            },
        }
    ]

    const formik = useFormik({
        initialValues: {},
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Title",
            fieldName: "title",
            filterCondition: ["title", "like"],
            element: <FormInput placeholder="Title" formik={formik} name="title" />
        }
    ]

    const pageActions: PageHeaderActions = [
        {
            text: "Add Template",
            onClick: addMultiTemplatedisclosure.onOpen,
            isDisabled: isValidating || isLoading,
            buttonVariant: 'default',
        },
    ]

    return (
        <>
            <div className="w-full flex flex-col gap-6 2xl:gap-10">
                <div className="flex flex-col gap-3 2xl:gap-3">
                    <PageHeader actions={pageActions} subtitle="Manage print templates" enableBackButton title="Print Templates" />
                    
                    <PrintTemplateUploadDialog disclosure={disclosure} docId={id ?? ""}/>
                    <MultiPrintTemplateCreateDialog disclosure={addMultiTemplatedisclosure}/>

                    <div className="-mt-3">
                        <Panel>
                            <CustomTable isLoading={isLoading} data={data} columns={columns} showColumnFilters={false}
                                searchable={true}
                                filterConfig={{
                                    initialArgs,
                                    filterFormik: formik,
                                    filters: tableFilters,
                                    swrKeyPrefix: PRINT_TEMPLATE_TAGS.LIST,
                                    setRequestData
                                }}
                                pagination />
                        </Panel>
                    </div>
                </div>
                <div className="py-1 " />
            </div>
        </>
    )
}

export default PrintTemplateListPage