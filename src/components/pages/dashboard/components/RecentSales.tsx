import {useFrappeGetCall} from "frappe-react-hooks";
import {DASHBOARD} from "@/consts/methods.consts.ts";
import {DASHBOARD_TAGS} from "@/consts/tag.consts.ts";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {stringIsEmpty} from "@/utils/utils.ts";
import _ from "lodash";
import {useNavigate} from "react-router-dom";


export function RecentSales() {
    const navigate = useNavigate()
    const {data} = useFrappeGetCall(DASHBOARD.TODAY_SHIFT, {}, DASHBOARD_TAGS.TODAY_SHIFT)

    const shiftDetails: Array<any> = _.get(data, "message.shift_details", [])

    const shiftLineMarkup = (
        shiftDetails.map((line: any, index: number) => (
            <div key={index} className="flex items-center">
                <div className=" justify-center items-center gap-x-1.5">
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
                         src={`https://ui-avatars.com/api/?name=${_.get(line, 'full_name', 'N/A')}&background=${'AFECEF'}`}
                         alt=""/>
                </div>
                <div className="ml-4 space-y-1 cursor-pointer hover:text-amber-600"
                     onClick={() => navigate(`/app/pumpers/${line?.id}`)}>
                    <p className="text-sm font-medium leading-none">{line?.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                        {line?.nic}
                    </p>
                </div>
                <div className="ml-auto space-y-1">
                    <p className="text-sm font-medium leading-none cursor-pointer hover:text-amber-600"
                       onClick={() => navigate(`/app/pump/${line?.pump}`)}>{line?.pump}</p>
                </div>
            </div>
        ))
    )

    return (

        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Now on Shift</CardTitle>
                <CardDescription>
                    <div className="flex gap-2">
                        Shift
                        <div className="cursor-pointer hover:text-amber-600"
                             onClick={() => navigate(`/app/shift/${data?.message.name}`)}>
                            #{stringIsEmpty(data?.message.name)}
                        </div>
                    </div>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                    {shiftLineMarkup}
                </div>
            </CardContent>
        </Card>
    )
}
