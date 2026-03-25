import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { useLocalStorage } from "@uidotdev/usehooks"
import { get } from "lodash"

export const JournalEntryPage = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')

    const src = `${url}/app/journal-entry/new-journal-entry`

    return (
        <div>
            <PageHeader enableBackButton title="Journal Entry" subtitle="Accounts" />
            <IFrame src={src} type="new_entry" />
        </div>
    )
}