import PageHeader from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import useIsLoading from "@/components/hooks/useIsLoading"
import { JOURNAL_ENTRY_METHODS } from "@/consts/methods.consts"
import { reversedColorSchema } from "@/consts/schema.consts"
import { JOURNAL_ENTRY } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, stringIsEmpty } from "@/utils/utils"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useParams } from "react-router-dom"
import LedgerTablePage from "./LedgerTablePage"

export const ViewJournalEntryPage = () => {
    const { id } = useParams()

    const swrKey = `${JOURNAL_ENTRY.VIEW}-${id}`

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(JOURNAL_ENTRY_METHODS.GET,
        { id }, swrKey)

    const journalEntryData = get(_data, 'message.journal_entry[0]', {});
    const ledgerData = get(_data, 'message.ledger_report')

    const isPageLoading = useIsLoading(isLoading, isValidating)

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={isPageLoading}
                subtitle="General Ledger"
                title={stringIsEmpty(get(journalEntryData, 'name'))}

            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Basic Information">

                    <TupleCardLine
                        title="Posting Date"
                        value={stringIsEmpty(get(journalEntryData, "posting_date"))}
                    />

                    <TupleCardLine
                        title="Total Credit"
                        value={currencyFormatter(get(journalEntryData, "total_credit", "N/A"))}
                    />

                    <TupleCardLine
                        title="Total Debit"
                        value={currencyFormatter(get(journalEntryData, "total_debit", "N/A"))}
                    />

                    <TupleCardLine
                        title="Total"
                        value={currencyFormatter(get(journalEntryData, "total_amount", "N/A"))}
                    />

                    <TupleCardLine
                        title="Remark"
                        value={stringIsEmpty(get(journalEntryData, "user_remark"))}
                    />

                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine
                        type="badge"
                        colorSchema={reversedColorSchema[journalEntryData?.reversed_je]}
                        title="Reversed"
                        value={stringIsEmpty(get(journalEntryData, "reversed_je"))}
                    />

                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(get(journalEntryData, "values.creation"))}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(get(journalEntryData, "values.modified"))}
                    />

                </TupleCard>
            </div>

            <Panel title="General Ledger">
                <LedgerTablePage isPageLoading={isPageLoading} ledgerData={ledgerData} />
            </Panel>
        </>
    )
}

export default ViewJournalEntryPage

