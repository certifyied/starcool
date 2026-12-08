
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    // 1. Verify cron authorization
    const authHeader = request.headers.get("authorization");

    if (
      !process.env.CRON_SECRET ||
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Check environment variables
    const apiKey = process.env.SEARCHAPI_API_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

    if (!apiKey || !supabaseUrl || !supabaseSecret) {
      return Response.json(
        { error: "Missing environment variables" },
        { status: 500 }
      );
    }

    // 3. Connect to Supabase using server-side secret
    const supabase = createClient(
      supabaseUrl,
      supabaseSecret,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    // 4. Fetch Google reviews from SearchApi
    const params = new URLSearchParams({
      engine: "google_maps_reviews",
      place_id: "ChIJOeDNomNaoyoRj9rwVNNTcao",
      sort_by: "newest",
      hl: "en",
      gl: "in",
      num: "20",
      api_key: apiKey,
    });

    const response = await fetch(
      `https://www.searchapi.io/api/v1/search?${params.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      const details = await response.text();

      console.error("SearchApi error:", response.status, details);

      return Response.json(
        { error: "SearchApi request failed" },
        { status: 502 }
      );
    }

    const data = await response.json();

    const reviews = data.reviews || [];
    const business = data.place_result;

    if (!business) {
      return Response.json(
        { error: "Business information missing from SearchApi response" },
        { status: 502 }
      );
    }

    // 5. Convert Google reviews to database rows
    const reviewRows = reviews.map((review) => ({
      review_id: review.review_id,
      reviewer_name: review.user?.name || "Google user",
      reviewer_thumbnail: review.user?.thumbnail || null,
      reviewer_profile_url: review.user?.link || null,
      reviewer_review_count: review.user?.reviews ?? null,
      reviewer_photo_count: review.user?.photos ?? null,
      rating: review.rating ?? null,
      review_text: review.text || null,
      review_date: review.date || null,
      iso_date: review.iso_date || null,
      review_url: review.link || null,
      source: review.source || "Google",
      likes: review.likes ?? 0,
      rating_details: review.rating_details || null,
      images: review.images || null,
      updated_at: new Date().toISOString(),
    }));

    // 6. Save or update reviews without duplicates
    if (reviewRows.length > 0) {
      const { error: reviewsError } = await supabase
        .from("google_reviews")
        .upsert(reviewRows, { onConflict: "review_id" });

      if (reviewsError) {
        console.error("Supabase reviews error:", reviewsError);

        return Response.json(
          { error: "Unable to save reviews" },
          { status: 500 }
        );
      }
    }

    // 7. Update business information
    const { error: metadataError } = await supabase
      .from("google_reviews_metadata")
      .upsert(
        {
          id: 1,
          business_name: business.title || "STAR COOL KOCHI",
          business_rating: business.rating ?? null,
          business_review_count: business.reviews ?? null,
          last_fetched_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (metadataError) {
      console.error("Supabase metadata error:", metadataError);

      return Response.json(
        { error: "Unable to save business information" },
        { status: 500 }
      );
    }

    // 8. Return update summary
    return Response.json({
      success: true,
      business: business.title,
      fetchedReviews: reviews.length,
      savedReviews: reviewRows.length,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cron reviews error:", error);

    return Response.json(
      { error: "Something went wrong while updating reviews" },
      { status: 500 }
    );
  }
}
