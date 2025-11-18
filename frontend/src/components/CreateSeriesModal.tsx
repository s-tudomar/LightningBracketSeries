import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useCreateSeries } from "@/hooks/useLightningHooks";

interface CreateSeriesModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const schema = z.object({
    seriesId: z.string().min(3, "Series ID too short").max(32, "Series ID too long").regex(/^[a-zA-Z0-9-_]+$/, "Only letters, numbers, - and _ are allowed"),
    headline: z.string().min(3, "Headline too short").max(50, "Headline too long"),
    entryFee: z.string().regex(/^\d+(\.\d+)?$/, "Invalid amount"),
    duration: z.string().regex(/^\d+$/, "Invalid duration"),
});

type FormData = z.infer<typeof schema>;

export function CreateSeriesModal({ open, onOpenChange }: CreateSeriesModalProps) {
    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            seriesId: "",
            entryFee: "0.01",
            duration: "60" // minutes
        }
    });
    const { createSeries, isPending, isSuccess, error } = useCreateSeries();

    useEffect(() => {
        if (isSuccess) {
            reset();
            onOpenChange(false);
        }
    }, [isSuccess, onOpenChange, reset]);

    const onSubmit = async (data: FormData) => {
        createSeries(data.seriesId, data.headline, data.entryFee, Number(data.duration));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-black/90 border-neon-purple/20 text-white backdrop-blur-xl sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-display text-neon-purple">Initialize New Series</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        Create a new bracket series. Set the rules and the prize pool.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Series ID</label>
                        <input
                            {...register("seriesId")}
                            className="w-full bg-black/50 border border-white/10 rounded p-2 focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                            placeholder="e.g. lightning-week-42"
                        />
                        {errors.seriesId && <p className="text-red-500 text-xs">{errors.seriesId.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Headline</label>
                        <input
                            {...register("headline")}
                            className="w-full bg-black/50 border border-white/10 rounded p-2 focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                            placeholder="e.g. Cyberpunk 2077 Launch Party"
                        />
                        {errors.headline && <p className="text-red-500 text-xs">{errors.headline.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Entry Fee (ETH)</label>
                            <input
                                {...register("entryFee")}
                                className="w-full bg-black/50 border border-white/10 rounded p-2 focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                            />
                            {errors.entryFee && <p className="text-red-500 text-xs">{errors.entryFee.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Duration (Minutes)</label>
                            <input
                                {...register("duration")}
                                className="w-full bg-black/50 border border-white/10 rounded p-2 focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                            />
                            {errors.duration && <p className="text-red-500 text-xs">{errors.duration.message}</p>}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full mt-6 bg-neon-purple text-black font-bold py-3 rounded hover:bg-neon-purple/90 transition-colors flex items-center justify-center gap-2"
                    >
                        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Deploy Series"}
                    </button>
                    {error && <p className="text-red-500 text-xs">{error.message}</p>}
                </form>
            </DialogContent>
        </Dialog>
    );
}
