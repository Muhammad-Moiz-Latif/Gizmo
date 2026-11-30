import { LandingOpening } from "../components/landing/LandingOpening";
import { CategoryTiles } from "../components/landing/CategoryTiles";
import { FeaturedEdit } from "../components/landing/FeaturedEdit";
import { DealOfTheDay } from "../components/landing/DealOfTheDay";
import { BrandWall } from "../components/landing/BrandWall";
import { Promises } from "../components/landing/Promises";

/**
 * Six screens, each exactly one viewport tall, then the footer's closing screen
 * (rendered by the layout): hero + navbar, categories, the edit, the deal, the brand
 * wall, the promises, close.
 */
export const LandingPage = () => {
    return (
        <div>
            <LandingOpening />
            <CategoryTiles />
            <FeaturedEdit />
            <DealOfTheDay />
            <BrandWall />
            <Promises />
        </div>
    )
}
