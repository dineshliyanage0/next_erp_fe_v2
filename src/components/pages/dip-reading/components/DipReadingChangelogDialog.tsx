import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useFrappeGetCall } from "frappe-react-hooks";
import { Loader, LoaderIcon } from "lucide-react";
import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { get } from "lodash";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { dateFormatter } from "@/utils/utils";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { Panel } from "@/components/common/panel/Panel";
import { ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import Image from "@/assets/no_items-5.png";
import { DIP_READING_TAGS } from "@/consts/tag.consts";
import { DIP_READING } from "@/consts/methods.consts";

const DipReadingChangelogDialog = ({ disclosure }: { disclosure: UseDisclosureStateProps }) => {
    const id = disclosure.state?.id;
    const swrKey = useSwrKey(DIP_READING_TAGS.DIP_READING_CHANGE_LOG, id);
    const { sortHandler } = useCustomTable();

    const { data, isLoading } = useFrappeGetCall(
        DIP_READING.GET_DIP_READING_CHANGELOG,
        { id },
        swrKey,
        { keepPreviousData: true }
    );

    const rawLog = get(data, "message", []) || [];

    const changelog = [...rawLog].sort((a, b) => new Date(a.creation).getTime() - new Date(b.creation).getTime());

    const parseChanges = (entry: any) => {
        try {
            const parsed = JSON.parse(entry.data || "{}");
            const changed = parsed.changed || [];
            return changed.map((item: any[]) => ({
                label: item[0].replace(/_/g, " ").replace(/\b\w/g, (l: any) => l.toUpperCase()),
                old_value: item[1],
                new_value: item[2]
            }));
        } catch {
            return [];
        }
    };

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "label",
            header(ctx) {
                return sortHandler({ context: ctx, text: "Field" });
            },
            cell(ctx) {
                const value = ctx.getValue() as string;
                return <div>{value || "N/A"}</div>;
            }
        },
        {
            accessorKey: "old_value",
            header(ctx) {
                return sortHandler({ context: ctx, text: "Old Value" });
            },
            cell(ctx) {
                const value = ctx.getValue() as string;
                return <div>{value || "N/A"}</div>;
            }
        },
        {
            accessorKey: "new_value",
            header(ctx) {
                return sortHandler({ context: ctx, text: "New Value", align: "end" });
            },
            cell(ctx) {
                const value = ctx.getValue() as string;
                return <div className="text-end">{value || "N/A"}</div>;
            }
        }
    ];

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="min-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Dip Reading Changelog</DialogTitle>
                    <DialogDescription>
                        Track the initial entry and all subsequent updates.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 pb-4 max-h-[60vh] overflow-y-auto p-[1px] min-w-[300px]">
                    {!isLoading && changelog.length > 0 &&
                        changelog.map((entry: any, index: number) => {
                            const isFirst = index === 0;
                            const changes = parseChanges(entry);

                            return (
                                <Panel
                                    key={entry.name}
                                    title={
                                        isFirst
                                            ? `Initial Record (Created On ${dateFormatter(entry.creation)})`
                                            : `Updated On ${dateFormatter(entry.creation)}`
                                    }
                                >
                                    <TupleCard>
                                        <TupleCardLine
                                            title={isFirst ? "Created By" : "Edited By"}
                                            value={entry?.modified_by || entry?.owner || "Unknown"}
                                        />
                                    </TupleCard>

                                    {changes.length > 0 && (
                                        <CustomTable
                                            isLoading={false}
                                            showColumnFilters={false}
                                            searchable={false}
                                            columns={columns}
                                            data={changes}
                                        />
                                    )}
                                </Panel>
                            );
                        })}

                    {!isLoading && changelog.length === 0 && (
                        <div className="col-span-3 flex flex-col items-center justify-between relative">
                            <img src={Image} className="bg-transparent w-[500px] h-[500px]" />
                            <p className="text-gray-400 absolute bottom-10 flex justify-center items-center z-50">
                                No updates available.
                            </p>
                        </div>
                    )}

                    {isLoading && (
                        <div>
                            <Loader className="mx-auto animate-spin" />
                        </div>
                    )}
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button onClick={disclosure.onClose} disabled={isLoading} className="flex gap-2" type="submit">
                        {isLoading && <LoaderIcon className="animate-spin" />}
                        Ok
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DipReadingChangelogDialog;
