
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { get } from "lodash";
import { useLocalStorage } from "@uidotdev/usehooks";
import useDisclosure from "@/components/hooks/useDisclosure";
import { PaymentUploadDialog } from "./PaymentUploadDialog";
import { COMPANY } from "@/consts/methods.consts";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import ViewSystemPaymentModal from "./ViewSystemPaymentModal";

const SystemPaymentListPage = () => {

    const disclosure = useDisclosure()
    const viewPaymentRecordDisclosure = useDisclosure()

    const [selectedPaymentRecord, setSelectedPaymentRecord] = useState<any>(null);

    const [storeValue] = useLocalStorage('organization_details', '')
    const baseUrl = get(storeValue, 'url', '')

    const { sortHandler, linkHandler } = useCustomTable()

    const { data, isLoading }: any = useFrappeGetCall(COMPANY.GET_SYSTEM_PAYMENT_LIST,
        {}, COMPANY_TAGS.SYSTEM_PAYMENT_LIST);

    const tableData = get(data, "message", [])

    const downloadHandler = (url: string, name: string) => {
        if (!url) return;

        const fileExtension = url.split('.').pop()?.split('?')[0];
        const fileName = `${name || 'file'}.${fileExtension}`;

        const link = document.createElement('a');
        link.href = baseUrl + url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }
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
                const value: any = ctx.getValue?.();
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        setSelectedPaymentRecord(value);
                        viewPaymentRecordDisclosure.onOpen();
                    }
                })
            }
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description',
                })
            }
        },
        {
            accessorKey: "date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date',
                })
            },

        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-start">
                    {moneyFormatter(value)}
                </div>
            }

        },
        {
            accessorKey: "_",
            header() {
                return (<div className="flex justify-end ">Actions</div>)
            },
            cell(ctx) {
                return (
                    <div className="flex justify-end gap-2 ">
                        <div
                            className={'text-xs text-orange-500 hover:text-orange-700 transition-all cursor-pointer border rounded-md px-1 py-0.5 border-orange-500 hover:bg-orange-100'}
                            onClick={() => downloadHandler(ctx.row.original?.payment_attachment, ctx.row.original?.date)}>Download</div>
                    </div>
                )
            },
        }
    ]

    return (
        <>
            <div className="w-full flex flex-col">
                <PaymentUploadDialog disclosure={disclosure} />
                <ViewSystemPaymentModal disclosure={viewPaymentRecordDisclosure} paymentRecordID={selectedPaymentRecord} />

                <div className="flex pb-3">
                    <Button size={"sm"} onClick={disclosure.onOpen}>Make Payment</Button>
                </div>

                <div>
                    <p className="font-semibold">System Payment List</p>
                    <CustomTable
                        isLoading={isLoading}
                        data={tableData}
                        columns={columns}
                        showColumnFilters={false}
                        searchable={false}
                        pagination
                    />
                </div>
            </div>

        </>
    )
}

export default SystemPaymentListPage