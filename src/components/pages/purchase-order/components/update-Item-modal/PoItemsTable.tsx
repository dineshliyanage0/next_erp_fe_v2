import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { htmlSanitizer } from "@/components/libs/libs"
import { Button } from "@/components/ui/button"
import { COMMON, COMMON_METHODS, PURCHASE_ORDER } from "@/consts/methods.consts"
import { UOM } from "@/consts/schema.consts"
import { PURCHASE_ORDER_TAGS } from "@/consts/tag.consts"
import { customeJsonParser } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik"
import { useFrappePostCall } from "frappe-react-hooks"
import { get } from "lodash"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import * as Yup from "yup"
import ItemLineEditModal from "./ItemLineEditModal"


const PoItemsTable = ({ parentFormik }: any) => {
    const { actionHandler, moneyHandler, sortHandler, headerHandler } = useCustomTable()
    const { call, loading } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS)
    const itemLineEditDisclosure = useDisclosureState()
    const [isOpen, setIsOpen] = useState(false)

    const tableData = get(parentFormik.values, 'items', [])
    const onSubmitHandler = (values: any) => {
        call(values).then((res: any) => {
            const lineDetails = get(res, 'message', {})
            parentFormik.setFieldValue('items', [{
                rate: get(formik.values, 'price_list_rate') ? get(formik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate'),
                item_name: lineDetails?.description,
                item_code: lineDetails?.item_code,
                schedule_date: lineDetails?.schedule_date,
                net_rate: lineDetails?.net_rate,
                tax_amount: lineDetails?.tax_amount,
                qty: lineDetails?.qty,
                uom: lineDetails?.uom,
                tax_rate: lineDetails?.tax_rate,
                line_total: lineDetails?.line_total,
            }, ...tableData])
            formik.resetForm()

        }).catch((error: any) => {
            const serverMessages = get(error, '_server_messages', {})
            const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
            const message = customeJsonParser(jsonParsedServerMessage[0], '')
            toast.error(htmlSanitizer(message?.message || error.message || "An error occurred"));
        })
    }

    const formik = useFormik({
        initialValues: {
            item_code: "",
            qty: "",
            price_list_rate: "",
            uom: 'Nos'
        },
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item code is required"),
            qty: Yup.number()
                .typeError('Quantity must be a number')
                .positive('Quantity cannot be negative')
                .test('is-valid-transfer', 'This field is required and only numbers can be entered', function (value: any) {
                    return this.parent.qty > 0
                }),
        }),
        onSubmit: onSubmitHandler
    });


    useEffect(() => {
        if (get(formik.values, 'item_code')) {
            call({
                'item_code': get(formik.values, 'item_code'),
                qty: 1,
                transaction_date: get(parentFormik.values, 'transaction_date')
            }).then((res: any) => {
                formik.setFieldValue("price_list_rate", get(res, 'message.price_list_rate'))
            })
        }
    }, [JSON.stringify(get(formik.values, 'item_code'))])


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx: any) {
                return sortHandler({
                    text: "Item Code",
                    context: ctx,
                })
            },
        },
        {
            accessorKey: "item_name",
            header(ctx: any) {
                return sortHandler({
                    text: "Item Name",
                    context: ctx,
                })
            },
        },
        {
            accessorKey: "qty",
            header(ctx: any) {
                return sortHandler({
                    text: "Quantity",
                    context: ctx,
                })
            },
        },
        {
            accessorKey: "uom",
            header(ctx: any) {
                return sortHandler({
                    text: "UOM",
                    context: ctx,
                })
            },
        },
        {
            accessorKey: "rate",
            header(ctx: any) {
                return sortHandler({
                    text: "Unit Price",
                    context: ctx,
                    align: "end",
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate',
                    align: "end",
                })
            }
        },
        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">
                        Actions
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = structuredClone(get(parentFormik.values, 'items'))
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    parentFormik.setFieldValue('items', items)
                                }
                            },
                            {
                                text: "Edit",
                                className: "text-blue-500",
                                onClick: () => {
                                    let values = { ...ctx.row.original, index: ctx.row.index }
                                    itemLineEditDisclosure.onOpen(values)
                                }
                            },
                        ])}
                    </div>
                )
            }
        }
    ]

    return (
        <>
            <Panel>
                <div className="grid grid-cols-4 gap-3">
                    <FormSearchableDropdown
                        isDisabled={loading}
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={formik}
                        method={COMMON.GET_ITEM_LIST_FOR_PURCHASE_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{}}
                        swrKey={PURCHASE_ORDER_TAGS.PURCHASE_ORDER_ITEM_DD} />

                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" formik={formik} name="uom" />
                    <FormInput type="number" label="Quantity" formik={formik} name="qty" isRequired />
                    <FormInput type="number" label="Unit Price" formik={formik} name="price_list_rate" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>
                <div className="max-h-[400px] overflow-y-auto" >
                    <CustomTable disableExport isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                        columns={columns}
                        data={tableData} />
                </div>
                <ItemLineEditModal parentFormik={parentFormik} itemLineEditDisclosure={itemLineEditDisclosure} />
            </Panel>
        </>
    )
}

export default PoItemsTable