import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts";

const DocTypeDataDialog = ({ disclosure }: { disclosure: UseDisclosureStateProps }) => {
    const navigate = useNavigate()
    const { sortHandler, badgeHandler, linkHandler } = useCustomTable();

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    accessorKey: "name",
                    onClick: () => navigate(ctx.row.original.path)
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema,
                })
            },
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                    align:'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()

                return <div className="text-end">
                    {value}
                </div>
            },
        },
    ]

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg max-w-[1200px]">
                <DialogHeader>
                    <DialogTitle>{disclosure?.state?.docType}s</DialogTitle>
                    <DialogDescription>
                        You can view all the results
                    </DialogDescription>
                </DialogHeader>

                <CustomTable
                    containerClassName="overflow-y-auto h-[70vh]"
                    isLoading={false}
                    columns={columns}
                    data={disclosure?.state?.lines || []} />

            </DialogContent>
        </Dialog>
    );
};

export default DocTypeDataDialog;