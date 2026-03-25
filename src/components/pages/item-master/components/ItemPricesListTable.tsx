import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button.tsx";
import { ITEM_MASTER, REPORTS } from "@/consts/methods.consts.ts";
import { REPORT_TAGS } from "@/consts/tag.consts";
import { BADGE_CLASSES } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { Plus } from "lucide-react";
import moment from "moment";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

interface IProps {
    id: string | undefined
}

const ItemPricesListTable: React.FC<IProps> = ({ id }) => {
    const swrKey = "item-price-list-" + id
    const navigate = useNavigate()


    const { hideLoading, showLoading } = useLoading();
    const { sortHandler, moneyHandler, linkHandler } = useCustomTable()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data } = useFrappeGetCall(ITEM_MASTER.GET_ITEM_PRICES_LIST, { id: id }, id ? swrKey : null)
    const { data: reportSettings, isLoading } = useFrappeGetCall(REPORTS.GET_REPORT_SETTINGS, {}, REPORT_TAGS.GET_REPORT_SETTINGS)
    const { call, loading } = useFrappePostCall(ITEM_MASTER.ADD_ITEM_PRICE, {
        invalidateKeys: [
            swrKey
        ]
    })

    const isCoopIntegrated = get(reportSettings, 'message.coop_integrated', false)

    const formik = useFormik({
        initialValues: {
            valid_from: moment().format("YYYY-MM-DD"),
        },
        validationSchema: Yup.object({
            valid_from: Yup.date().required("Valid From date is required"),
            price_list: Yup.string().required("Price List is required"),
            price_list_rate: Yup.number().typeError("Price List Rate must be a number")
                .required("Price List Rate is required")
                .positive("Price List Rate must be a positive number")
                .positive("Price List Rate must be a positive number")
        }),
        onSubmit: values => showConfirmationDialog({
            description: "Are you sure, You want to add item price?",
            onConfirm: () => create(values)
        })
    });

    const create = (values: any) => {
        showLoading();
        toast.promise(call({
            item_code: id, ...values
        }), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                formik.resetForm()

                setTimeout(() => {
                    if (window) {
                        window.location.reload();
                    }
                }, 100)

                return "Successfully added a price list";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const tableData = _.get(data, "message", [])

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
                        navigate(`/app/item-price/${id}`)
                    }
                })
            }
        },
        {
            accessorKey: "price_list",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Price List'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("price_list")
                        navigate(`/app/price-list/${id}`)
                    }
                })
            }
        },
        // {
        //     accessorKey: "---",
        //     header: "Type",
        //     cell(ctx) {
        //         if (ctx.row.original?.buying) {
        //             return <Badge className={`${BADGE_CLASSES["purple"]} my-0 py-0`}>Buying</Badge>
        //         }

        //         return <Badge className={`${BADGE_CLASSES["green"]} my-0 py-0`}>Selling</Badge>
        //     }
        // },
        {
            accessorKey: "valid_from",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: "Valid From"
                })
            },
        },
        {
            accessorKey: "valid_upto",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text:  "Valid Upto",
                })
            },
            cell(ctx) {
                return ctx.row.getValue("valid_upto") || "N/A"
            },
        },
        {
            accessorKey: "--",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text:  "Status",
                })
            },
            cell(ctx) {
                if (ctx.row.getValue("valid_upto")) {
                    return <Badge className={`${BADGE_CLASSES["red"]} my-0 py-0`}>Inactive</Badge>
                }

                return <Badge className={`${BADGE_CLASSES["green"]} my-0 py-0`}>Active</Badge>
            }
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Price List Rate',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                    align: "end"
                })
            }
        }
    ]

    if (isCoopIntegrated) {
        return <>
            <Panel title="Item Price">

                <CustomTable disableExport isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    }

    return (
        <>
            <div className="grid grid-cols-4 gap-3">
                <FormInput label="Valid From" type="date" formik={formik} name="valid_from" isRequired />
                <FormDropDown label="Price List" formik={formik} method={ITEM_MASTER.GET_PRICE_LIST}
                    name="price_list" isRequired />
                <FormInput label="Rate" formik={formik} name="price_list_rate" isRequired />
            </div>

            <div className="flex justify-end w-full gap-3 mt-3">
                <Button size={"sm"} className="flex gap-2 pl-2" variant="outline" onClick={formik.submitForm}>
                    <Plus className="h-4" /> Add Item Price
                </Button>
            </div>

            <CustomTable disableExport isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                columns={columns}
                data={tableData} />
        </>
    )
}

const Mapper = {
    0: "No",
    1: "Yes"
}

const ColorSchema = {
    0: "red",
    1: "green"
}

export default ItemPricesListTable