import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button.tsx";
import { TableCell, TableRow } from "@/components/ui/table";
import { REPORTS } from "@/consts/methods.consts.ts";
import { currencyFormatter } from "@/utils/utils.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import * as Yup from "yup";
import {useDownloadExcel} from "react-export-table-to-excel";
import {useRef} from "react";
import MessageBox from "@/components/common/message-box/MessageBox.tsx";

const AccountsReceivableSummaryReportPage = () => {
    const tableRef = useRef(null);
    const { moneyHandler, sortHandler } = useCustomTable()

    const agingBasesOnDropDownOptions: DropdownOption[] = [
        {
            value: "Due Date",
            label: "Due Date",
        },
        {
            value: "Posting Date",
            label: "Posting Date",
        },
    ];

    const formik = useFormik({
        initialValues: {
            report_date: null,
            ageing_based_on: 'Due Date'
        },
        validationSchema: Yup.object({
            report_date: Yup.string().required("Posting Date is required"),
        }),
        onSubmit: () => {
        }
    })

    const {
        data,
        isLoading
    } = useFrappeGetCall(REPORTS.SUMMARY_ACCOUNTS_RECEIVABLE, formik.values, 'accounts-receivable-summary-report' + JSON.stringify(formik.values), { revalidateIfStale: true })

    const {onDownload} = useDownloadExcel({
        currentTableRef: tableRef.current,
        filename: `Accounts Receivable Summery-${formik.values.report_date}`,
        sheet: 'Accounts Receivable Summery'
    })

    const tableData: Array<any> = _.get(data, "message.result", [])
    const summary = _.get(data, "message.summary", [])

    const summaryLine = (
        <TableRow>
            <TableCell>
                <p className="font-bold">Total</p>
            </TableCell>
            {summary.map((line: any, index: number) => (
                <TableCell key={index}>
                    <SummaryCell>{line > 0 ? currencyFormatter(line) : ""}</SummaryCell>
                </TableCell>
            ))}

        </TableRow>
    )

    const columns: ColumnDef<any>[] = _.get(data, "message.columns", [])
        // .filter((line: any) => !['party_account', 'territory', 'customer_primary_contact', 'cost_center', 'customer_group', 'currency', 'po_no'].includes(line.fieldname))
        .map((line: any) => ({
            accessorKey: line.fieldname,
            header(ctx: any) {
                if (line.fieldtype == 'Currency') {
                    return sortHandler({
                        context: ctx,
                        align: 'end',
                        text: line.label,
                    })
                }

                return sortHandler({
                    context: ctx,
                    text: line.label,
                })
            },
            cell(ctx: any) {

                if (line.fieldtype == 'Currency') {
                    return moneyHandler({
                        context: ctx,
                        align: 'end',
                        accessorKey: line.fieldname
                    })
                }

                // if (line.fieldname == 'party') {
                //     return <div style={{ width: `${line.width * 2}px` }}>{ctx.row.getValue(line.fieldname)}</div>
                // }

                return <div style={{ width: `${line.width}px` }}>{ctx.row.getValue(line.fieldname)}</div>
            }
        }
        ))

    const pageActions: PageHeaderActions = [
        {
            text: "Export to Excel",
            onClick: onDownload,
            isDisabled: tableData.length === 0,
            buttonVariant: 'default'
        },
    ]

    return (
        <>
            <PageHeader
                isLoading={isLoading}
                title="Accounts Receivable (Summary)"
                subtitle="Accounting Reports" enableBackButton
                actions={pageActions}
            />
            <MessageBox type="message">
                <p>Please set the report date to view the report</p>
            </MessageBox>
            <div className="mb-3">
                <Panel disabled={isLoading} classNames="flex">
                <div className="grid grid-cols-4 gap-3 w-full mr-3">
                        <FormDatePicker placeHolder="Report Date" formik={formik} name="report_date" />
                        <FormDropDown name="ageing_based_on" formik={formik} options={agingBasesOnDropDownOptions} />
                    </div>

                    <Button disabled={!formik.dirty} onClick={() => formik.resetForm()}
                        variant="outline">Clear</Button>
                </Panel>
            </div>

            <Panel>
                <CustomTable
                    ref={tableRef}
                    isLoading={isLoading}
                    columns={columns}
                    data={tableData}
                    summaryRow={summaryLine}
                />
            </Panel>
        </>
    );
};

const SummaryCell = ({ children }: any) => (
    <div className="flex items-center justify-end">
        <p className="font-bold">{children}</p>
    </div>
)

export default AccountsReceivableSummaryReportPage;