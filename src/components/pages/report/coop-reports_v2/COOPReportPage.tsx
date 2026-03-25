import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useParams } from "react-router-dom";
import '../table.css';
import { COOPReportListPage } from "./COOPReportListPage";
import GenerateNewReportDialog from "./GenerateNewReportDialog";

const COOPReportPage = () => {
    const { report_type } = useParams()
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "New Report",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        },
    ]

    return (
        <>
            <PageHeader enableBackButton actions={pageActions} title={`Form ${report_type} Report`} subtitle="Accounting Report" />
            <GenerateNewReportDialog report={report_type as any} disclosure={disclosure} />
            <COOPReportListPage />
        </>
    )
}

export default COOPReportPage