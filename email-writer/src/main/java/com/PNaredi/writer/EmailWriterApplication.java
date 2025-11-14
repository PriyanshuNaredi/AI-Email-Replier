package com.PNaredi.writer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EmailWriterApplication {

	public static void main(String[] args) {
        System.setProperty("io.netty.noUnsafe", "true");
		SpringApplication.run(EmailWriterApplication.class, args);
	}

}
