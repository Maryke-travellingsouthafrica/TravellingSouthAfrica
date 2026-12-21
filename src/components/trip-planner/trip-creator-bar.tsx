'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Translatable } from '../translatable';
import { routes } from '@/lib/data/routes';
import { useToast } from '@/hooks/use-toast';

interface TripCreatorBarProps {
    onTripCreate: (name: string, routeSlug?: string, reverse?: boolean) => void;
}

export function TripCreatorBar({ onTripCreate }: TripCreatorBarProps) {
    const [newTripName, setNewTripName] = useState('');
    const [selectedRoute, setSelectedRoute] = useState('');
    const [reverseRoute, setReverseRoute] = useState(false);
    const { toast } = useToast();

    const handleCreateTrip = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTripName) {
            toast({
                variant: "destructive",
                title: "Missing Information",
                description: "Please provide a name for your new trip.",
            });
            return;
        }
        onTripCreate(newTripName, selectedRoute, reverseRoute);
        // Reset form
        setNewTripName('');
        setSelectedRoute('');
        setReverseRoute(false);
    };
    
    const handleRouteChange = (value: string) => {
        setSelectedRoute(value);
        if (value) {
            const routeName = routes.find(r => r.slug === value)?.name;
            if (routeName) setNewTripName(routeName);
        } else {
             if (routes.some(r => r.name === newTripName)) {
                setNewTripName('');
            }
        }
    }

    // Sits in the bar under the Plan My Trip banner (<PageBanner controls>).
    return (
        <form onSubmit={handleCreateTrip} className="mx-auto flex max-w-4xl flex-col gap-3 md:flex-row md:items-center">
            <Label htmlFor="trip-name" className="sr-only">Trip Name</Label>
            <Input
                id="trip-name"
                placeholder="Name your new trip..."
                value={newTripName}
                onChange={(e) => setNewTripName(e.target.value)}
                className="bg-background md:flex-1"
            />
            <div className="flex items-center gap-4">
                <Select value={selectedRoute} onValueChange={handleRouteChange}>
                    <SelectTrigger className="w-full bg-background md:w-[220px]" aria-label="Or create from a route">
                        <SelectValue placeholder="Or create from a route" />
                    </SelectTrigger>
                    <SelectContent>
                        {routes.filter(r => r.name.startsWith('N') || r.name.startsWith('R')).sort((a,b) => a.name.localeCompare(b.name)).map(r => <SelectItem key={r.slug} value={r.slug}>{r.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <div className="flex shrink-0 items-center space-x-2">
                    <Checkbox id="reverse-route" checked={reverseRoute} onCheckedChange={(checked) => setReverseRoute(checked as boolean)} />
                    <Label htmlFor="reverse-route" className="text-sm"><Translatable text="Reverse"/></Label>
                </div>
            </div>
            <Button type="submit" className="w-full md:w-auto">
                <Translatable text="Create Trip" />
            </Button>
        </form>
    );
}
