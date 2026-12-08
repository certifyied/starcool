
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return Response.json(
        { error: "Supabase environment variables are missing." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const [
      { data: reviews, error: reviewsError },
      { data: metadata, error: metadataError },
    ] = await Promise.all([
      supabase
        .from("google_reviews")
        .select("*")
        .order("iso_date", { ascending: false }),

      supabase
        .from("google_reviews_metadata")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (reviewsError || metadataError) {
      console.error("Supabase reviews error:", reviewsError);
      console.error("Supabase metadata error:", metadataError);

      return Response.json(
        { error: "Unable to load saved reviews." },
        { status: 500 }
      );
    }

    return Response.json({
      business: {
        title: metadata?.business_name || "STAR COOL KOCHI",
        rating: metadata?.business_rating ?? null,
        reviews: metadata?.business_review_count ?? 0,
      },

      reviews: (reviews || []).map((review) => ({
        review_id: review.review_id,

        user: {
          name: review.reviewer_name,
          thumbnail: review.reviewer_thumbnail,
          link: review.reviewer_profile_url,
          reviews: review.reviewer_review_count,
          photos: review.reviewer_photo_count,
        },

        rating: review.rating,
        text: review.review_text,
        date: review.review_date,
        iso_date: review.iso_date,
        link: review.review_url,
        source: review.source,
        likes: review.likes,
        rating_details: review.rating_details,
        images: review.images,
      })),
    });
  } catch (error) {
    console.error("Reviews API error:", error);

    return Response.json(
      { error: "Something went wrong while loading reviews." },
      { status: 500 }
    );
  }
}
