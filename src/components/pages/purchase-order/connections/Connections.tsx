import { CONNECTIONS } from "@/consts/methods.consts";
import { CONNECTION_TAGS } from "@/consts/tag.consts";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { Loader2 } from "lucide-react";
import { ConnectionSection } from "./ConnectionSection";

const Connections = ({ docType, docName }: any) => {

    const swrKey = CONNECTION_TAGS.GET_CONNECTIONS + docType + docName

    const { data: _data, isLoading } = useFrappeGetCall(
        CONNECTIONS.GET_CONNECTIONS,
        {
            doc_type: docType,
            doc_name: docName
        },
        docName ? swrKey : null,
        { revalidateIfStale: true }
    );

    const data = get(_data, "message", []) || []

    return (
        <>
            {
                isLoading && <div className="flex w-full justify-center items-center mt-6"><Loader2 /></div>
            }

            {
                !isLoading && data?.length == 0 &&
                <div className="flex w-full justify-center items-center">No Data</div>
            }

            <div className="grid grid-cols-3 gap-x-3 gap-y-4">
                {
                    !isLoading && data?.length > 0 &&
                    data?.map((line: any, index: any) => (
                        <ConnectionSection key={index} data={line} />
                    ))
                }
            </div>
        </>

    );
};

export default Connections;