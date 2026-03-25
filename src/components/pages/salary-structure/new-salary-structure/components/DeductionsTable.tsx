import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { Button } from "@/components/ui/button";
import { SALARY_STRUCTURE } from "@/consts/methods.consts";
import { yesNoOptionsV3 } from "@/consts/schema.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { cloneDeep, get } from "lodash";
import { Plus } from "lucide-react";
import { useEffect } from "react";
import * as Yup from "yup";
import DeductionEditModal from "./DeductionEditModal";
import { SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { currencyFormatter } from "@/utils/utils";

const DeductionsTable = ({ formik }: any) => {

    const tableData = get(formik, 'values.deductions', [])
    const { moneyHandler, cellHandler, actionHandler, sortHandler, badgeHandler } = useCustomTable()
    const disclosure = useDisclosureState()

    const childFormik: any = useFormik({
        initialValues: {
            salary_component: "",
            do_not_include_in_total: 0,
        },
        validationSchema: Yup.object({
            salary_component: Yup.string().required("Salary component is required"),
        }),
        onSubmit: (values) => {
            formik.setFieldValue('deductions', [values, ...tableData])
            childFormik.resetForm()
            childFormik.setFieldValue("do_not_include_in_total", 0)
            childFormik.resetForm({
                values: {
                    ...formik.initialValues,
                    do_not_include_in_total: 0,
                },
            });
        }
    });

    const amount = get(childFormik, 'values.salary_component_meta.amount')

    useEffect(() => {
        childFormik.setFieldValue('amount', amount)
    }, [amount])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "salary_component",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Component',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'salary_component'
                })
            }
        },
        {
            accessorKey: "do_not_include_in_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'start',
                    text: 'Include in Total',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: {
                        1: "No",
                        0: "Yes"

                    },
                    colorSchema: {
                        1: "red",
                        0: "green"
                    },
                    accessorKey: 'do_not_include_in_total'
                })
            },
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.getValue()
                if (value) {
                    return moneyHandler({
                        context: ctx,
                        align: 'end',
                        accessorKey: 'amount'
                    })
                }

                return (
                    <div className={'text-end'}>{currencyFormatter(0)}</div>
                )
            },
        },
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Edit",
                                className: "text-red-500",
                                onClick: () => {
                                    const selectedRow = ctx.row.original
                                    const index = ctx.row.index
                                    disclosure.onOpen({
                                        selectedRow,
                                        index
                                    })

                                }
                            },
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(tableData)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    formik.setFieldValue('deductions', items)
                                }
                            }
                        ])}
                    </div>
                )
            },
        },
    ]


    return (
        <>
            <Panel title="Deductions">
                <div className="grid grid-cols-4 gap-3">
                    <FormDropDown
                        isRequired
                        label="Salary Component"
                        name="salary_component"
                        formik={childFormik}
                        method={SALARY_STRUCTURE.GET_SALARY_COMPONENTS_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={SALARY_STRUCTURE_TAG.SALARY_COMPONENTS_DEDUCTION_DD}
                        methodBody={{ type: 'deduction' }}
                    />
                    <FormDropDown
                        isRequired
                        label="Include in Total"
                        name="do_not_include_in_total"
                        formik={childFormik}
                        options={yesNoOptionsV3}
                    />
                    <FormInput label="Amount" type="number" formik={childFormik} name={"amount"} />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={childFormik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns}
                    data={tableData} />
                <DeductionEditModal parentFormik={formik} disclosure={disclosure} />
            </Panel>
        </>
    )
}

export default DeductionsTable