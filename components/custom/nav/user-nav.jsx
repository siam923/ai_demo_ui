"use client";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function UserNav({ user, className }) {
    if (!user) {
        return null;
    }

    const initials = user.email
        ?.split("@")[0]
        ?.split(/[._-]/)
        ?.map(part => part[0])
        ?.join("")
        ?.toUpperCase()
        ?.slice(0, 2) || "U";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button 
                    variant="ghost" 
                    size="sm"
                    className={cn(
                        "h-9 gap-2 px-2 hover:bg-primary/5 group transition-all duration-300",
                        className
                    )}
                >
                    <Avatar className="h-7 w-7 border border-primary/20 group-hover:border-primary/40 transition-colors">
                        <AvatarImage 
                            src={`https://avatar.vercel.sh/${user.email}`}
                            alt={user.email || "User avatar"} 
                        />
                        <AvatarFallback className="text-xs bg-gradient-to-br from-primary/20 to-primary/10">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium max-w-[150px] truncate">
                        {user.email?.split("@")[0]}
                    </span>
                </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent 
                className="w-56 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2" 
                align="end"
            >
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Account</p>
                        <p className="text-xs leading-none text-muted-foreground truncate">
                            {user.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href="/profile" className="flex items-center">
                            <User className="mr-2 h-4 w-4" />
                            My Usage
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href="/company" className="flex items-center">
                            <User className="mr-2 h-4 w-4" />
                            Company Usage
                        </Link>
                    </DropdownMenuItem>
                    
      
                </DropdownMenuGroup>
                
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
