import PageHeader from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import CreditLimitApprovalListDataTable from "./components/CreditLimitApprovalListDataTable"

const CreditLimitApprovalsListPage = () => {

    return (
        <>
            <PageHeader title="Credit Limit Approval List" subtitle="Accounting" />

            <Panel>
                <CreditLimitApprovalListDataTable />
            </Panel>
        </>
    )
}

export default CreditLimitApprovalsListPage