import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, WORKSHEET } from "@/consts/methods.consts";
import { SERVICE_INVOICE_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, debounce, get } from "lodash";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import EditOtherSalesModal from "./EditOtherSalesModal";
import { truncateToTwoDecimals } from "@/utils/utils";

const OtherSalesLinesTable = ({ parentFormik, parentLoading }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler } = useCustomTable()
    const tableData = get(parentFormik, 'values.other_sales', [])
    const editLineDisclosure = useDisclosureState()

    const { call, loading } = useFrappePostCall(WORKSHEET.GET_ITEM_EXTRA_DETAILS);

    const childFormik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            item_code: Yup.string()
                .required("Item is required"),

            qty: Yup.number()
                .typeError("Only numbers are allowed")
                .required("Quantity is required"),

            price_list_rate: Yup.number()
                .typeError("Only numbers are allowed")
                .moreThan(0, "Rate must be greater than zero")
                .required("Rate is required"),

            discount_amount: Yup.number()
                .typeError("Only numbers are allowed")
                .min(0, "Discount cannot be negative")
        }),
        onSubmit: async (values) => {
            try {
                const discountAmount = +get(values, 'discount_amount', 0)
                const priceListRate = +get(values, 'price_list_rate', 0)
                const itemName = get(values, 'item_code_meta.label', 0)

                let rate = priceListRate - discountAmount
                const lineTotal = truncateToTwoDecimals(rate * +get(values, 'qty', 0))

                // const lineDetailsResponse = await call({
                //     ...values,
                //     customer: get(parentFormik.values, 'pumper')
                // })

                // const lineDetails = get(lineDetailsResponse, 'message', {})

                parentFormik.setFieldValue('other_sales', [...tableData, {
                    ...values, item_name: itemName, discount_amount: discountAmount, line_total: lineTotal, rate: rate,
                }])

                childFormik.resetForm()
            } catch (error: any) {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
                throw error
            }
        }
    });

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                })
            },
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                })
            }
        },
        {
            accessorKey: "discount_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Discount',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'discount_amount',
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate',
                })
            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'line_total',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Actions',
                })
            },
            cell(ctx) {
                return (<div className="float-end">
                    {actionHandler([
                        {
                            text: "Edit",
                            onClick: () => {
                                let line: any = ctx.row.original
                                const index = ctx.row.index
                                editLineDisclosure.onOpen({ "selectedLine": line, "lines": tableData, index })
                            }
                        },
                        {
                            text: "Delete",
                            className: "text-red-500 ",
                            onClick: () => {
                                let items = cloneDeep(get(parentFormik.values, 'other_sales'))
                                const index = ctx.row.index
                                items.splice(index, 1);
                                parentFormik.setFieldValue('other_sales', items)
                            }
                        }
                    ])}
                </div>)

            }
        }
    ]

    const transactionDate = get(parentFormik.values, 'posting_date')
    const priceListRate = get(childFormik.values, 'price_list_rate')

    useEffect(() => {
        const fetchItemPrice = () => {
            call({
                customer: get(parentFormik, 'values.pumper'),
                item_code: childFormik.values.item_code,
                transaction_date: transactionDate,
                qty: childFormik.values.qty,
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);

                if (priceListRate != itemPrice) {
                    childFormik.setFieldValue('price_list_rate', itemPrice)
                }
            }).catch((error) => {
                console.error("Error fetching item price:", error);
            })
        };

        const debouncedFetchItemPrice = debounce(fetchItemPrice, 500);

        debouncedFetchItemPrice();

        return () => {
            debouncedFetchItemPrice.cancel();
        };
    }, [childFormik.values.qty, childFormik.values.item_code]);

    const selectedItemPrice = get(childFormik.values, 'message', null)

    useEffect(() => {
        if (get(childFormik.values, 'item_code')) {
            childFormik.setFieldValue('price_list_rate', selectedItemPrice ? selectedItemPrice : 0)
        }
    }, [JSON.stringify(selectedItemPrice)])


    return (
        <>
            <div className="grid grid-cols-4 gap-3">

                <FormSearchableDropdown
                    isDisabled={!get(parentFormik.values, 'posting_date') || !get(parentFormik.values, 'pumper')}
                    isRequired
                    label="Item"
                    name="item_code"
                    formik={childFormik}
                    method={COMMON.GET_ITEM_LIST_WITHOUT_FUEL_FOR_DD}
                    methodBody={{
                        only_stock_items: false
                    }}
                    swrKey={SERVICE_INVOICE_TAGS.SERVICE_ITEM_LIST_DD} />

                <FormInput
                    type="number"
                    min={0}
                    label="Quantity"
                    formik={childFormik}
                    name="qty"
                    isRequired
                />

                <FormInput
                    type="number"
                    min={0}
                    label="Unit Price"
                    formik={childFormik}
                    name="price_list_rate"
                />

                <FormInput
                    type="number"
                    min={0}
                    label="Discount"
                    formik={childFormik}
                    name="discount_amount"
                />
            </div>

            <div className="flex justify-end w-full gap-3 mt-3">
                <Button disabled={loading} size={"sm"} className="flex pl-2" variant={"outline"}
                    onClick={childFormik.submitForm}>
                    <Plus className="h-4" /> Add Line
                </Button>
            </div>

            <CustomTable
                disableExport={true}
                summaryRow={<SummaryLine tableData={tableData} />}
                pagination={false} isLoading={loading || parentLoading}
                showColumnFilters={false} searchable={false}
                columns={columns} data={tableData || []} />

            <EditOtherSalesModal disclosure={editLineDisclosure} parentFormik={parentFormik} postingDate={get(parentFormik, 'values.posting_date')} />
        </>
    )
}

export default OtherSalesLinesTable

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "total": 0 })
    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let total = 0;

        tableData.forEach((item: any) => {
            total += +item.line_total
        });

        let _total: any = parseFloat(`${total}`)

        _total = moneyFormatter(_total)

        setLineSummary({
            "total": _total,
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={6} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-green-700 text-right">{get(lineSummary, 'total', 0)}</p>
            </TableCell>
        </TableRow>)
}