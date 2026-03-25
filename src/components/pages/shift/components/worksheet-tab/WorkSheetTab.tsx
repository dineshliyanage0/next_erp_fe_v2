import { Panel } from "@/components/common/panel/Panel"
import WorksheetDataTable from "./WorksheetDataTable"

const WorkSheetTab = ({shiftDocstatus}:any) => {
    return (
        <Panel topPadding title="Worksheets">
            <WorksheetDataTable shiftDocstatus={shiftDocstatus} />
        </Panel>
    )
}

export default WorkSheetTab