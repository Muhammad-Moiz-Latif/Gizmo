import { LandingOpening } from "../components/landing/LandingOpening";
import { CategoryTiles } from "../components/landing/CategoryTiles";
import { DealOfTheDay } from "../components/landing/DealOfTheDay";
import { FeaturedEdit } from "../components/landing/FeaturedEdit";
import { TrustLine } from "../components/landing/TrustLine";
import { Promises } from "../components/landing/Promises";


export const LandingPage = () => {
    return (
        <div>
            <LandingOpening />
            <CategoryTiles />
            <DealOfTheDay />
            <FeaturedEdit />
            <TrustLine />
            <Promises />
        </div>
    )
}
