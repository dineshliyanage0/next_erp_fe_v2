import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { DASHBOARD } from "@/consts/methods.consts";
import { DASHBOARD_TAGS } from "@/consts/tag.consts";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { stringIsEmpty } from "@/utils/utils";

const LedgerModal = ({ disclosure }: any) => {
    const id = disclosure.state?.id;
    const swrKey = useSwrKey(DASHBOARD_TAGS.GET_ACCOUNT_LEDGER, [id]);
    const { data: response, isLoading, isValidating } = useFrappeGetCall(
        DASHBOARD.GET_GENERAL_LEDGER_FOR_ACCOUNTS,
        { id },
        swrKey
    );

    const data = get(response, 'message.result', []);
    const loading: boolean = useIsLoading(isLoading, isValidating);

    const isBoldRow = (account: string) =>
        account === 'Total' || account === 'Closing (Opening + Total)';

    const columns = [
        { key: 'posting_date', header: 'Posting Date', align: 'start' },
        { key: 'account', header: 'Account', align: 'start', width: 'w-[200px]' },
        { key: 'debit', header: 'Debit (LKR)', align: 'end', width: 'w-[150px]' },
        { key: 'credit', header: 'Credit (LKR)', align: 'end', width: 'w-[150px]' },
        { key: 'balance', header: 'Balance (LKR)', align: 'end', width: 'w-[150px]' },
        { key: 'voucher_type', header: 'Voucher Type', align: 'start' },
        { key: 'voucher_subtype', header: 'Voucher Subtype', align: 'start' },
        { key: 'voucher_no', header: 'Voucher No', align: 'start', width: 'w-[200px]' },
        { key: 'against', header: 'Against Account', align: 'start', width: 'w-[250px]' },
        { key: 'party_type', header: 'Party Type', align: 'start', width: 'w-[100px]' },
        { key: 'party', header: 'Party', align: 'start', width: 'w-[100px]' },
        { key: 'cost_center', header: 'Cost Center', align: 'start', width: 'w-[100px]' },
        { key: 'against_voucher_type', header: 'Against Voucher Type', align: 'start', width: 'w-[100px]' },
        { key: 'against_voucher', header: 'Against Voucher', align: 'end', width: 'w-[100px]' }
    ];

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[1500px] h-[600px] flex flex-col">
                <DialogHeader>
                    <DialogTitle>{disclosure.state?.label}</DialogTitle>
                    <DialogDescription>General Ledger</DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-auto">
                    <table className=" border-collapse">
                        <thead className="sticky top-0 z-10 bg-white shadow-sm">
                            <tr>
                                {columns.map((col) => (
                                    <th
                                        key={col.key}
                                        className={`${col.width || ''} text-${col.align} text-sm font-medium px-4 py-2 whitespace-nowrap border-b`}
                                    >
                                        {col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={columns.length} className="text-center h-[400px]">
                                        Loading...
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} className="text-center py-4">
                                        No data available
                                    </td>
                                </tr>
                            ) : (
                                data.map((row: any, rowIndex: number) => (
                                    <tr key={rowIndex}>
                                        {columns.map((col) => {
                                            const value = row[col.key];
                                            const isBold = isBoldRow(row.account);
                                            const className = `${col.width || ''} text-${col.align} text-sm px-4 py-2 ${isBold ? 'font-bold' : 'font-normal'} whitespace-nowrap border-b`;

                                            if (['debit', 'credit', 'balance'].includes(col.key)) {
                                                return (
                                                    <td key={col.key} className={className}>
                                                        {`LKR ${Number(value).toLocaleString()}`}
                                                    </td>
                                                );
                                            }

                                            return (
                                                <td key={col.key} className={className}>
                                                    {stringIsEmpty(value)}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default LedgerModal;
