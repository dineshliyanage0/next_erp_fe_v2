import { useNavigate } from "react-router-dom";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import JournalEntryListDataTable from "./components/JournalEntryListDataTable";
import { Panel } from "@/components/common/panel/Panel";

const JournalEntryListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Journal Entry",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Journal Entry" subtitle="Accounting" actions={pageActions} />
            <Panel>
                <JournalEntryListDataTable />
            </Panel>

        </>
    )
}

export default JournalEntryListPage